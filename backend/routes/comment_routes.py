from flask import Blueprint, request, jsonify, session
from models import db, Comment, CommentLike, Resource, User

comment_bp = Blueprint('comments', __name__, url_prefix='/api/comments')

@comment_bp.route('/<int:resource_id>', methods=['GET'])
def get_comments(resource_id):
    current_user_id = session.get('user_id')
    # Get top-level comments (parent_id is None)
    top_comments = Comment.query.filter_by(resource_id=resource_id, parent_id=None)\
        .order_by(Comment.created_at.desc()).all()
    
    return jsonify({'comments': [c.to_dict(current_user_id) for c in top_comments]}), 200

@comment_bp.route('/<int:resource_id>', methods=['POST'])
def add_comment(resource_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
        
    data = request.get_json() or {}
    content = data.get('content', '').strip()
    parent_id = data.get('parent_id') # integer or None

    if not content:
        return jsonify({'error': 'Comment content cannot be empty.'}), 400

    resource = Resource.query.get_or_404(resource_id)
    comment = Comment(resource_id=resource.id, user_id=user_id, parent_id=parent_id, content=content)
    db.session.add(comment)
    db.session.commit()

    return jsonify({'message': 'Comment posted!', 'comment': comment.to_dict(user_id)}), 201

@comment_bp.route('/<int:comment_id>', methods=['PUT'])
def edit_comment(comment_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    comment = Comment.query.get_or_404(comment_id)
    if comment.user_id != user_id:
        return jsonify({'error': 'You can only edit your own comment.'}), 403

    data = request.get_json() or {}
    content = data.get('content', '').strip()
    if not content:
        return jsonify({'error': 'Comment cannot be empty.'}), 400

    comment.content = content
    db.session.commit()

    return jsonify({'message': 'Comment updated!', 'comment': comment.to_dict(user_id)}), 200

@comment_bp.route('/<int:comment_id>', methods=['DELETE'])
def delete_comment(comment_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    user = User.query.get(user_id)
    comment = Comment.query.get_or_404(comment_id)

    if comment.user_id != user_id and user.role not in ['Admin', 'Moderator']:
        return jsonify({'error': 'Permission denied.'}), 403

    db.session.delete(comment)
    db.session.commit()

    return jsonify({'message': 'Comment deleted.'}), 200

@comment_bp.route('/<int:comment_id>/like', methods=['POST'])
def like_comment(comment_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401

    comment = Comment.query.get_or_404(comment_id)
    existing_like = CommentLike.query.filter_by(comment_id=comment_id, user_id=user_id).first()

    if existing_like:
        db.session.delete(existing_like)
        comment.likes_count = max(0, comment.likes_count - 1)
        liked = False
    else:
        new_like = CommentLike(comment_id=comment_id, user_id=user_id)
        db.session.add(new_like)
        comment.likes_count += 1
        liked = True

    db.session.commit()
    return jsonify({'liked': liked, 'likes_count': comment.likes_count}), 200
