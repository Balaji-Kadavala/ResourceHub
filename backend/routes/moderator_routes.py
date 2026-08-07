from flask import Blueprint, request, jsonify, session
from models import db, Resource, Report, User, Notification

mod_bp = Blueprint('moderator', __name__, url_prefix='/api/moderator')

def check_mod_permission():
    user_id = session.get('user_id')
    if not user_id:
        return None, jsonify({'error': 'Unauthorized'}), 401
    user = User.query.get(user_id)
    if not user or user.role not in ['Moderator', 'Admin']:
        return None, jsonify({'error': 'Access denied. Moderator or Admin role required.'}), 403
    return user, None, None

@mod_bp.route('/pending', methods=['GET'])
def get_pending():
    user, err, status = check_mod_permission()
    if err:
        return err, status

    pending = Resource.query.filter_by(status='pending').order_by(Resource.created_at.desc()).all()
    return jsonify({'pending_resources': [r.to_dict(user.id) for r in pending]}), 200

@mod_bp.route('/approve/<int:resource_id>', methods=['POST'])
def approve_resource(resource_id):
    user, err, status = check_mod_permission()
    if err:
        return err, status

    resource = Resource.query.get_or_404(resource_id)
    resource.status = 'approved'
    
    # Notify uploader
    notif = Notification(
        user_id=resource.uploader_id,
        message=f"Your uploaded resource '{resource.title}' has been approved by a moderator!",
        type='success',
        link=f"/resources/{resource.id}"
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({'message': 'Resource approved!'}), 200

@mod_bp.route('/reject/<int:resource_id>', methods=['POST'])
def reject_resource(resource_id):
    user, err, status = check_mod_permission()
    if err:
        return err, status

    data = request.get_json() or {}
    reason = data.get('reason', 'Does not comply with community guidelines.').strip()

    resource = Resource.query.get_or_404(resource_id)
    resource.status = 'rejected'

    notif = Notification(
        user_id=resource.uploader_id,
        message=f"Your upload '{resource.title}' was rejected: {reason}",
        type='warning'
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({'message': 'Resource rejected.'}), 200

@mod_bp.route('/reports', methods=['GET'])
def get_reports():
    user, err, status = check_mod_permission()
    if err:
        return err, status

    reports = Report.query.order_by(Report.created_at.desc()).all()
    return jsonify({'reports': [rep.to_dict() for rep in reports]}), 200

@mod_bp.route('/reports/<int:report_id>/resolve', methods=['POST'])
def resolve_report(report_id):
    user, err, status = check_mod_permission()
    if err:
        return err, status

    data = request.get_json() or {}
    action = data.get('action', 'resolved') # resolved, delete_resource
    
    report = Report.query.get_or_404(report_id)
    report.status = 'resolved'
    
    if action == 'delete_resource' and report.resource:
        db.session.delete(report.resource)
        
    db.session.commit()
    return jsonify({'message': 'Report marked as resolved.'}), 200

@mod_bp.route('/warn-user/<int:target_user_id>', methods=['POST'])
def warn_user(target_user_id):
    user, err, status = check_mod_permission()
    if err:
        return err, status

    data = request.get_json() or {}
    reason = data.get('reason', 'Repeated violation of platform terms.').strip()

    target_user = User.query.get_or_404(target_user_id)
    target_user.status = 'Warned'

    notif = Notification(
        user_id=target_user.id,
        message=f"Official Warning: {reason}",
        type='warning'
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({'message': f'Warning issued to {target_user.name}.'}), 200
