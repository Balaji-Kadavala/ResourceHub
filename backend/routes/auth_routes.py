from flask import Blueprint, request, jsonify, session, current_app
from werkzeug.utils import secure_filename
import os
import uuid
from models import db, User

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    email = data.get('email', '').strip().lower()
    name = data.get('name', '').strip()
    password = data.get('password', '')
    college = data.get('college', '').strip()
    department = data.get('department', '').strip()
    semester = int(data.get('semester', 1))
    
    if not email or not name or not password:
        return jsonify({'error': 'Name, email, and password are required.'}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email is already registered.'}), 400
        
    profile_pic = 'default_avatar.png'
    if 'profile_pic' in request.files:
        file = request.files['profile_pic']
        if file and file.filename:
            ext = file.filename.rsplit('.', 1)[-1].lower()
            if ext in {'png', 'jpg', 'jpeg'}:
                filename = f"avatar_{uuid.uuid4().hex[:8]}.{ext}"
                save_path = os.path.join(current_app.config['AVATAR_FOLDER'], filename)
                os.makedirs(os.path.dirname(save_path), exist_ok=True)
                file.save(save_path)
                profile_pic = filename

    user = User(
        name=name,
        email=email,
        college=college,
        department=department,
        semester=semester,
        profile_pic=profile_pic,
        role='Student'
    )
    user.set_password(password)
    
    db.session.add(user)
    db.session.commit()
    
    session['user_id'] = user.id
    return jsonify({
        'message': 'Registration successful!',
        'user': user.to_dict(include_private=True)
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password.'}), 401
        
    if user.status == 'Banned':
        return jsonify({'error': 'Your account has been banned due to policy violation.'}), 403
        
    session['user_id'] = user.id
    return jsonify({
        'message': 'Login successful!',
        'user': user.to_dict(include_private=True)
    }), 200

@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logged out successfully.'}), 200

@auth_bp.route('/me', methods=['GET'])
def get_me():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'user': None}), 200
        
    user = User.query.get(user_id)
    if not user:
        session.pop('user_id', None)
        return jsonify({'user': None}), 200
        
    return jsonify({'user': user.to_dict(include_private=True)}), 200

@auth_bp.route('/profile', methods=['PUT'])
def update_profile():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
        
    user = User.query.get(user_id)
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    if 'name' in data and data['name'].strip():
        user.name = data['name'].strip()
    if 'college' in data:
        user.college = data['college'].strip()
    if 'department' in data:
        user.department = data['department'].strip()
    if 'semester' in data:
        user.semester = int(data['semester'])
    if 'bio' in data:
        user.bio = data['bio'].strip()
        
    if 'profile_pic' in request.files:
        file = request.files['profile_pic']
        if file and file.filename:
            ext = file.filename.rsplit('.', 1)[-1].lower()
            if ext in {'png', 'jpg', 'jpeg'}:
                filename = f"avatar_{uuid.uuid4().hex[:8]}.{ext}"
                save_path = os.path.join(current_app.config['AVATAR_FOLDER'], filename)
                os.makedirs(os.path.dirname(save_path), exist_ok=True)
                file.save(save_path)
                user.profile_pic = filename

    db.session.commit()
    return jsonify({'message': 'Profile updated successfully!', 'user': user.to_dict(include_private=True)}), 200

@auth_bp.route('/change-password', methods=['PUT'])
def change_password():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
        
    user = User.query.get(user_id)
    data = request.get_json() or {}
    current_password = data.get('current_password', '')
    new_password = data.get('new_password', '')
    
    if not user.check_password(current_password):
        return jsonify({'error': 'Incorrect current password.'}), 400
        
    if not new_password or len(new_password) < 6:
        return jsonify({'error': 'New password must be at least 6 characters.'}), 400
        
    user.set_password(new_password)
    db.session.commit()
    return jsonify({'message': 'Password changed successfully.'}), 200
