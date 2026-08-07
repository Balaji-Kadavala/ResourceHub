from flask import Blueprint, request, jsonify, session
from models import db, User, Resource, Download, Subject, Department, College, Announcement, Notification, Report
from datetime import datetime, timedelta
from sqlalchemy import func

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def check_admin_permission():
    user_id = session.get('user_id')
    if not user_id:
        return None, jsonify({'error': 'Unauthorized'}), 401
    user = User.query.get(user_id)
    if not user or user.role != 'Admin':
        return None, jsonify({'error': 'Access denied. Admin role required.'}), 403
    return user, None, None

@admin_bp.route('/users', methods=['GET'])
def get_users():
    user, err, status = check_admin_permission()
    if err:
        return err, status

    query_str = request.args.get('q', '').strip()
    query = User.query
    if query_str:
        pattern = f"%{query_str}%"
        query = query.filter((User.name.ilike(pattern)) | (User.email.ilike(pattern)))
        
    users = query.order_by(User.created_at.desc()).all()
    return jsonify({'users': [u.to_dict(include_private=True) for u in users]}), 200

@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
def update_user_role(user_id):
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status

    data = request.get_json() or {}
    new_role = data.get('role', 'Student')
    if new_role not in ['Student', 'Moderator', 'Admin']:
        return jsonify({'error': 'Invalid role.'}), 400

    target_user = User.query.get_or_404(user_id)
    target_user.role = new_role
    db.session.commit()

    return jsonify({'message': f'Updated {target_user.name} role to {new_role}.', 'user': target_user.to_dict(include_private=True)}), 200

@admin_bp.route('/users/<int:user_id>/status', methods=['PUT'])
def update_user_status(user_id):
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status

    data = request.get_json() or {}
    new_status = data.get('status', 'Active')
    if new_status not in ['Active', 'Warned', 'Banned']:
        return jsonify({'error': 'Invalid status.'}), 400

    target_user = User.query.get_or_404(user_id)
    target_user.status = new_status
    db.session.commit()

    return jsonify({'message': f'Updated {target_user.name} status to {new_status}.'}), 200

@admin_bp.route('/announcements', methods=['GET', 'POST'])
def handle_announcements():
    if request.method == 'GET':
        announcements = Announcement.query.order_by(Announcement.created_at.desc()).all()
        return jsonify({'announcements': [a.to_dict() for a in announcements]}), 200
        
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status

    data = request.get_json() or {}
    title = data.get('title', '').strip()
    content = data.get('content', '').strip()
    priority = data.get('priority', 'medium')

    if not title or not content:
        return jsonify({'error': 'Title and content are required.'}), 400

    announcement = Announcement(title=title, content=content, priority=priority, author_id=admin_user.id)
    db.session.add(announcement)
    
    # Broadcast notification to active users
    users = User.query.all()
    for u in users:
        n = Notification(
            user_id=u.id,
            message=f"Announcement: {title}",
            type='announcement'
        )
        db.session.add(n)

    db.session.commit()
    return jsonify({'message': 'Announcement published!', 'announcement': announcement.to_dict()}), 201

@admin_bp.route('/announcements/<int:announcement_id>', methods=['DELETE'])
def delete_announcement(announcement_id):
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status

    announcement = Announcement.query.get_or_404(announcement_id)
    db.session.delete(announcement)
    db.session.commit()
    return jsonify({'message': 'Announcement deleted.'}), 200

@admin_bp.route('/analytics', methods=['GET'])
def get_analytics():
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status

    total_users = User.query.count()
    total_resources = Resource.query.count()
    total_downloads = Download.query.count()
    total_reports = Report.query.filter_by(status='pending').count()

    # File type breakdown
    file_types = db.session.query(Resource.file_type, func.count(Resource.id))\
        .group_by(Resource.file_type).all()
        
    file_type_data = {ft: count for ft, count in file_types}

    # Top downloaded resources
    top_downloaded = Resource.query.order_by(Resource.downloads_count.desc()).limit(5).all()

    # Popular subjects
    popular_subjects = db.session.query(Subject.name, func.count(Resource.id))\
        .join(Resource, Resource.subject_id == Subject.id)\
        .group_by(Subject.name)\
        .order_by(func.count(Resource.id).desc())\
        .limit(5).all()

    # Monthly upload simulation data / history
    monthly_uploads = [
        {'month': 'Mar', 'uploads': 12, 'downloads': 45},
        {'month': 'Apr', 'uploads': 25, 'downloads': 120},
        {'month': 'May', 'uploads': 40, 'downloads': 210},
        {'month': 'Jun', 'uploads': 65, 'downloads': 380},
        {'month': 'Jul', 'uploads': 80, 'downloads': 510},
        {'month': 'Aug', 'uploads': total_resources, 'downloads': total_downloads}
    ]

    return jsonify({
        'overview': {
            'total_users': total_users,
            'total_resources': total_resources,
            'total_downloads': total_downloads,
            'pending_reports': total_reports
        },
        'file_types': file_type_data,
        'top_downloaded': [r.to_dict() for r in top_downloaded],
        'popular_subjects': [{'subject': name, 'count': count} for name, count in popular_subjects],
        'monthly_stats': monthly_uploads
    }), 200

@admin_bp.route('/taxonomy/colleges', methods=['POST'])
def add_college():
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status
        
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    code = data.get('code', '').strip().upper()
    
    if not name or not code:
        return jsonify({'error': 'Name and code are required.'}), 400
        
    c = College(name=name, code=code)
    db.session.add(c)
    db.session.commit()
    return jsonify({'message': 'College added!', 'college': c.to_dict()}), 201

@admin_bp.route('/taxonomy/departments', methods=['POST'])
def add_department():
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status
        
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    code = data.get('code', '').strip().upper()
    college_id = data.get('college_id', type=int)
    
    if not name or not code or not college_id:
        return jsonify({'error': 'Name, code, and college_id are required.'}), 400
        
    d = Department(name=name, code=code, college_id=college_id)
    db.session.add(d)
    db.session.commit()
    return jsonify({'message': 'Department added!', 'department': d.to_dict()}), 201

@admin_bp.route('/taxonomy/subjects', methods=['POST'])
def add_subject():
    admin_user, err, status = check_admin_permission()
    if err:
        return err, status
        
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    code = data.get('code', '').strip().upper()
    semester = data.get('semester', 1, type=int)
    department_id = data.get('department_id', type=int)
    
    if not name or not code or not department_id:
        return jsonify({'error': 'Name, code, and department_id are required.'}), 400
        
    s = Subject(name=name, code=code, semester=semester, department_id=department_id)
    db.session.add(s)
    db.session.commit()
    return jsonify({'message': 'Subject added!', 'subject': s.to_dict()}), 201
