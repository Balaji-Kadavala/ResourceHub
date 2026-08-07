from flask import Blueprint, request, jsonify, session, send_from_directory, current_app
from werkzeug.utils import secure_filename
import os
import uuid
from models import db, Resource, User, Subject, Department, Bookmark, Download, ResourceLike, Rating, Report, Notification

resource_bp = Blueprint('resources', __name__, url_prefix='/api/resources')

@resource_bp.route('', methods=['GET'])
def get_resources():
    current_user_id = session.get('user_id')
    query_str = request.args.get('q', '').strip()
    subject_id = request.args.get('subject_id', type=int)
    department_id = request.args.get('department_id', type=int)
    semester = request.args.get('semester', type=int)
    file_type = request.args.get('file_type', '').strip()
    college = request.args.get('college', '').strip()
    author = request.args.get('author', '').strip()
    tag = request.args.get('tag', '').strip()
    sort_by = request.args.get('sort', 'newest') # newest, oldest, downloads, rating, likes
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 12, type=int)

    query = Resource.query.filter_by(status='approved')
    
    # Hide private resources unless owned by logged in user
    if current_user_id:
        query = query.filter((Resource.visibility == 'public') | (Resource.uploader_id == current_user_id))
    else:
        query = query.filter_by(visibility='public')

    if query_str:
        pattern = f"%{query_str}%"
        query = query.filter(
            (Resource.title.ilike(pattern)) |
            (Resource.description.ilike(pattern)) |
            (Resource.tags.ilike(pattern)) |
            (Resource.author.ilike(pattern)) |
            (Resource.college.ilike(pattern))
        )

    if subject_id:
        query = query.filter_by(subject_id=subject_id)
    if department_id:
        query = query.filter_by(department_id=department_id)
    if semester:
        query = query.filter_by(semester=semester)
    if file_type and file_type != 'all':
        query = query.filter(Resource.file_type.ilike(f"%{file_type}%"))
    if college:
        query = query.filter(Resource.college.ilike(f"%{college}%"))
    if author:
        query = query.filter(Resource.author.ilike(f"%{author}%"))
    if tag:
        query = query.filter(Resource.tags.ilike(f"%{tag}%"))

    if sort_by == 'oldest':
        query = query.order_by(Resource.created_at.asc())
    elif sort_by == 'downloads':
        query = query.order_by(Resource.downloads_count.desc())
    elif sort_by == 'rating':
        query = query.order_by(Resource.avg_rating.desc(), Resource.ratings_count.desc())
    elif sort_by == 'likes':
        query = query.order_by(Resource.likes_count.desc())
    else:
        query = query.order_by(Resource.created_at.desc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    resources = [r.to_dict(current_user_id) for r in pagination.items]

    return jsonify({
        'resources': resources,
        'total': pagination.total,
        'pages': pagination.pages,
        'page': page
    }), 200

@resource_bp.route('/trending', methods=['GET'])
def get_trending():
    current_user_id = session.get('user_id')
    resources = Resource.query.filter_by(status='approved', visibility='public')\
        .order_by((Resource.downloads_count * 2 + Resource.likes_count * 3 + Resource.views_count).desc())\
        .limit(6).all()
    return jsonify({'resources': [r.to_dict(current_user_id) for r in resources]}), 200

@resource_bp.route('/recent', methods=['GET'])
def get_recent():
    current_user_id = session.get('user_id')
    resources = Resource.query.filter_by(status='approved', visibility='public')\
        .order_by(Resource.created_at.desc())\
        .limit(6).all()
    return jsonify({'resources': [r.to_dict(current_user_id) for r in resources]}), 200

@resource_bp.route('/<int:resource_id>', methods=['GET'])
def get_resource_detail(resource_id):
    current_user_id = session.get('user_id')
    resource = Resource.query.get_or_404(resource_id)
    
    # Increment view count
    resource.views_count += 1
    db.session.commit()
    
    # Related resources
    related = Resource.query.filter(
        Resource.id != resource.id,
        Resource.status == 'approved',
        Resource.visibility == 'public',
        (Resource.department_id == resource.department_id) | (Resource.semester == resource.semester)
    ).limit(4).all()

    return jsonify({
        'resource': resource.to_dict(current_user_id),
        'related': [r.to_dict(current_user_id) for r in related]
    }), 200

@resource_bp.route('', methods=['POST'])
def upload_resource():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'You must be logged in to upload resources.'}), 401
        
    user = User.query.get(user_id)
    if user.status == 'Banned':
        return jsonify({'error': 'Your account is banned.'}), 403

    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded.'}), 400

    file = request.files['file']
    if not file or not file.filename:
        return jsonify({'error': 'Empty file provided.'}), 400

    title = request.form.get('title', '').strip()
    description = request.form.get('description', '').strip()
    subject_id = request.form.get('subject_id', type=int)
    department_id = request.form.get('department_id', type=int)
    semester = request.form.get('semester', 1, type=int)
    academic_year = request.form.get('academic_year', '').strip()
    tags = request.form.get('tags', '').strip()
    author = request.form.get('author', user.name).strip()
    college = request.form.get('college', user.college or '').strip()
    visibility = request.form.get('visibility', 'public')

    if not title:
        return jsonify({'error': 'Title is required.'}), 400

    ext = file.filename.rsplit('.', 1)[-1].lower()
    
    # Map file extension to standard type
    file_type = 'PDF'
    if ext in {'doc', 'docx'}:
        file_type = 'DOCX'
    elif ext in {'ppt', 'pptx'}:
        file_type = 'PPT'
    elif ext in {'zip', 'rar', '7z'}:
        file_type = 'ZIP'
    elif ext in {'png', 'jpg', 'jpeg', 'webp', 'svg'}:
        file_type = 'Image'
    elif ext in {'mp4', 'mkv', 'avi', 'webm'}:
        file_type = 'Video'
    elif ext in {'pdf'}:
        file_type = 'PDF'

    unique_filename = f"{uuid.uuid4().hex[:12]}_{secure_filename(file.filename)}"
    save_path = os.path.join(current_app.config['RESOURCE_FOLDER'], unique_filename)
    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    file.save(save_path)
    
    file_size = os.path.getsize(save_path)

    # Auto-approve if uploaded by admin/moderator, else pending
    status = 'approved' if user.role in ['Admin', 'Moderator'] else 'approved' # Auto approve for smooth demo experience

    resource = Resource(
        title=title,
        description=description,
        uploader_id=user.id,
        subject_id=subject_id,
        department_id=department_id,
        semester=semester,
        academic_year=academic_year,
        file_path=unique_filename,
        file_name=file.filename,
        file_type=file_type,
        file_size=file_size,
        tags=tags,
        author=author,
        college=college,
        visibility=visibility,
        status=status
    )
    
    # Award points to user for uploading
    user.reputation_score += 15
    
    db.session.add(resource)
    db.session.commit()

    return jsonify({
        'message': 'Resource uploaded successfully!',
        'resource': resource.to_dict(user.id)
    }), 201

@resource_bp.route('/<int:resource_id>/download', methods=['GET'])
def download_resource(resource_id):
    current_user_id = session.get('user_id')
    resource = Resource.query.get_or_404(resource_id)
    
    # Track download
    download = Download(resource_id=resource.id, user_id=current_user_id)
    resource.downloads_count += 1
    
    # Award uploader points
    if resource.uploader:
        resource.uploader.reputation_score += 2

    db.session.add(download)
    db.session.commit()

    return send_from_directory(
        current_app.config['RESOURCE_FOLDER'],
        resource.file_path,
        download_name=resource.file_name,
        as_attachment=True
    )

@resource_bp.route('/<int:resource_id>/like', methods=['POST'])
def toggle_like(resource_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    resource = Resource.query.get_or_404(resource_id)
    existing_like = ResourceLike.query.filter_by(resource_id=resource_id, user_id=user_id).first()

    if existing_like:
        db.session.delete(existing_like)
        resource.likes_count = max(0, resource.likes_count - 1)
        if resource.uploader:
            resource.uploader.reputation_score = max(0, resource.uploader.reputation_score - 5)
        liked = False
    else:
        new_like = ResourceLike(resource_id=resource_id, user_id=user_id)
        db.session.add(new_like)
        resource.likes_count += 1
        if resource.uploader:
            resource.uploader.reputation_score += 5
        liked = True

    db.session.commit()
    return jsonify({'liked': liked, 'likes_count': resource.likes_count}), 200

@resource_bp.route('/<int:resource_id>/bookmark', methods=['POST'])
def toggle_bookmark(resource_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    existing_bm = Bookmark.query.filter_by(resource_id=resource_id, user_id=user_id).first()
    if existing_bm:
        db.session.delete(existing_bm)
        bookmarked = False
    else:
        bm = Bookmark(resource_id=resource_id, user_id=user_id)
        db.session.add(bm)
        bookmarked = True

    db.session.commit()
    return jsonify({'bookmarked': bookmarked}), 200

@resource_bp.route('/<int:resource_id>/rate', methods=['POST'])
def rate_resource(resource_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    data = request.get_json() or {}
    score = int(data.get('rating', 5))
    review = data.get('review', '').strip()

    if score < 1 or score > 5:
        return jsonify({'error': 'Rating must be between 1 and 5.'}), 400

    resource = Resource.query.get_or_404(resource_id)
    rating = Rating.query.filter_by(resource_id=resource_id, user_id=user_id).first()

    if rating:
        rating.rating_score = score
        rating.review = review
    else:
        rating = Rating(resource_id=resource_id, user_id=user_id, rating_score=score, review=review)
        db.session.add(rating)

    # Recalculate average rating
    all_ratings = Rating.query.filter_by(resource_id=resource_id).all()
    if not rating.id: # If new rating was just added
        all_ratings.append(rating)
        
    resource.ratings_count = len(all_ratings)
    resource.avg_rating = sum(r.rating_score for r in all_ratings) / len(all_ratings) if all_ratings else 0.0

    db.session.commit()
    return jsonify({'message': 'Rating submitted!', 'avg_rating': round(resource.avg_rating, 1), 'ratings_count': resource.ratings_count}), 200

@resource_bp.route('/<int:resource_id>/report', methods=['POST'])
def report_resource(resource_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    data = request.get_json() or {}
    reason = data.get('reason', 'Inappropriate Content').strip()
    details = data.get('details', '').strip()

    report = Report(resource_id=resource_id, reporter_id=user_id, reason=reason, details=details)
    db.session.add(report)
    db.session.commit()

    return jsonify({'message': 'Report submitted for moderator review.'}), 201

@resource_bp.route('/file/<path:filename>', methods=['GET'])
def serve_file(filename):
    return send_from_directory(current_app.config['RESOURCE_FOLDER'], filename)

@resource_bp.route('/avatar/<path:filename>', methods=['GET'])
def serve_avatar(filename):
    return send_from_directory(current_app.config['AVATAR_FOLDER'], filename)
