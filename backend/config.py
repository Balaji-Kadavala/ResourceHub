import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'student-resource-hub-super-secret-key-2026'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or f"sqlite:///{os.path.join(BASE_DIR, 'hub.db')}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    AVATAR_FOLDER = os.path.join(BASE_DIR, 'uploads', 'avatars')
    RESOURCE_FOLDER = os.path.join(BASE_DIR, 'uploads', 'resources')
    
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50 MB limit
    ALLOWED_EXTENSIONS = {'pdf', 'docx', 'ppt', 'pptx', 'zip', 'png', 'jpg', 'jpeg', 'mp4', 'txt'}
