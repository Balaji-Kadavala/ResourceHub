from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='Student') # Student, Moderator, Admin
    college = db.Column(db.String(150), nullable=True)
    department = db.Column(db.String(100), nullable=True)
    semester = db.Column(db.Integer, default=1)
    bio = db.Column(db.Text, nullable=True)
    profile_pic = db.Column(db.String(255), default='default_avatar.png')
    reputation_score = db.Column(db.Integer, default=0)
    status = db.Column(db.String(20), default='Active') # Active, Warned, Banned
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    resources = db.relationship('Resource', backref='uploader', lazy=True, cascade="all, delete-orphan")
    comments = db.relationship('Comment', backref='author', lazy=True, cascade="all, delete-orphan")
    ratings = db.relationship('Rating', backref='user', lazy=True, cascade="all, delete-orphan")
    bookmarks = db.relationship('Bookmark', backref='user', lazy=True, cascade="all, delete-orphan")
    notifications = db.relationship('Notification', backref='user', lazy=True, cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self, include_private=False):
        data = {
            'id': self.id,
            'name': self.name,
            'email': self.email if include_private else None,
            'role': self.role,
            'college': self.college,
            'department': self.department,
            'semester': self.semester,
            'bio': self.bio,
            'profile_pic': self.profile_pic,
            'reputation_score': self.reputation_score,
            'status': self.status,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }
        return data

class College(db.Model):
    __tablename__ = 'colleges'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), unique=True, nullable=False)
    code = db.Column(db.String(20), unique=True, nullable=False)
    
    departments = db.relationship('Department', backref='college', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'departments_count': len(self.departments)
        }

class Department(db.Model):
    __tablename__ = 'departments'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    code = db.Column(db.String(20), nullable=False)
    college_id = db.Column(db.Integer, db.ForeignKey('colleges.id'), nullable=False)
    
    subjects = db.relationship('Subject', backref='department', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'college_id': self.college_id,
            'college_name': self.college.name if self.college else ''
        }

class Subject(db.Model):
    __tablename__ = 'subjects'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(20), nullable=False)
    semester = db.Column(db.Integer, nullable=False)
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'semester': self.semester,
            'department_id': self.department_id,
            'department_name': self.department.name if self.department else ''
        }

class Resource(db.Model):
    __tablename__ = 'resources'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    uploader_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    subject_id = db.Column(db.Integer, db.ForeignKey('subjects.id'), nullable=True)
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=True)
    semester = db.Column(db.Integer, nullable=False)
    academic_year = db.Column(db.String(20), nullable=True)
    file_path = db.Column(db.String(255), nullable=False)
    file_name = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(20), nullable=False) # PDF, DOCX, PPT, ZIP, Image, Video
    file_size = db.Column(db.Integer, default=0) # bytes
    thumbnail = db.Column(db.String(255), nullable=True)
    tags = db.Column(db.String(255), nullable=True)
    college = db.Column(db.String(150), nullable=True)
    author = db.Column(db.String(100), nullable=True)
    visibility = db.Column(db.String(20), default='public') # public, private
    status = db.Column(db.String(20), default='approved') # pending, approved, rejected
    views_count = db.Column(db.Integer, default=0)
    downloads_count = db.Column(db.Integer, default=0)
    likes_count = db.Column(db.Integer, default=0)
    avg_rating = db.Column(db.Float, default=0.0)
    ratings_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    comments = db.relationship('Comment', backref='resource', lazy=True, cascade="all, delete-orphan")
    ratings = db.relationship('Rating', backref='resource', lazy=True, cascade="all, delete-orphan")
    bookmarks = db.relationship('Bookmark', backref='resource', lazy=True, cascade="all, delete-orphan")
    downloads = db.relationship('Download', backref='resource', lazy=True, cascade="all, delete-orphan")
    likes = db.relationship('ResourceLike', backref='resource', lazy=True, cascade="all, delete-orphan")
    reports = db.relationship('Report', backref='resource', lazy=True, cascade="all, delete-orphan")

    def to_dict(self, current_user_id=None):
        subject_obj = Subject.query.get(self.subject_id) if self.subject_id else None
        department_obj = Department.query.get(self.department_id) if self.department_id else None
        
        is_bookmarked = False
        is_liked = False
        user_rating = 0
        if current_user_id:
            is_bookmarked = Bookmark.query.filter_by(resource_id=self.id, user_id=current_user_id).first() is not None
            is_liked = ResourceLike.query.filter_by(resource_id=self.id, user_id=current_user_id).first() is not None
            r = Rating.query.filter_by(resource_id=self.id, user_id=current_user_id).first()
            if r:
                user_rating = r.rating_score

        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'uploader': self.uploader.to_dict() if self.uploader else None,
            'subject_id': self.subject_id,
            'subject_name': subject_obj.name if subject_obj else 'General',
            'department_id': self.department_id,
            'department_name': department_obj.name if department_obj else 'General',
            'semester': self.semester,
            'academic_year': self.academic_year,
            'file_name': self.file_name,
            'file_type': self.file_type,
            'file_size': self.file_size,
            'file_path': self.file_path,
            'thumbnail': self.thumbnail,
            'tags': self.tags.split(',') if self.tags else [],
            'college': self.college or (self.uploader.college if self.uploader else ''),
            'author': self.author or (self.uploader.name if self.uploader else 'Anonymous'),
            'visibility': self.visibility,
            'status': self.status,
            'views_count': self.views_count,
            'downloads_count': self.downloads_count,
            'likes_count': self.likes_count,
            'avg_rating': round(self.avg_rating, 1),
            'ratings_count': self.ratings_count,
            'comments_count': len(self.comments),
            'is_bookmarked': is_bookmarked,
            'is_liked': is_liked,
            'user_rating': user_rating,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }

class Comment(db.Model):
    __tablename__ = 'comments'
    
    id = db.Column(db.Integer, primary_key=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    parent_id = db.Column(db.Integer, db.ForeignKey('comments.id'), nullable=True)
    content = db.Column(db.Text, nullable=False)
    likes_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    replies = db.relationship('Comment', backref=db.backref('parent', remote_side=[id]), lazy=True, cascade="all, delete-orphan")
    likes = db.relationship('CommentLike', backref='comment', lazy=True, cascade="all, delete-orphan")

    def to_dict(self, current_user_id=None):
        is_liked = False
        if current_user_id:
            is_liked = CommentLike.query.filter_by(comment_id=self.id, user_id=current_user_id).first() is not None

        return {
            'id': self.id,
            'resource_id': self.resource_id,
            'user': self.author.to_dict() if self.author else None,
            'parent_id': self.parent_id,
            'content': self.content,
            'likes_count': self.likes_count,
            'is_liked': is_liked,
            'replies': [r.to_dict(current_user_id) for r in self.replies],
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }

class CommentLike(db.Model):
    __tablename__ = 'comment_likes'
    id = db.Column(db.Integer, primary_key=True)
    comment_id = db.Column(db.Integer, db.ForeignKey('comments.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

class Rating(db.Model):
    __tablename__ = 'ratings'
    
    id = db.Column(db.Integer, primary_key=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    rating_score = db.Column(db.Integer, nullable=False) # 1 to 5
    review = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Bookmark(db.Model):
    __tablename__ = 'bookmarks'
    
    id = db.Column(db.Integer, primary_key=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Download(db.Model):
    __tablename__ = 'downloads'
    
    id = db.Column(db.Integer, primary_key=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    downloaded_at = db.Column(db.DateTime, default=datetime.utcnow)

class ResourceLike(db.Model):
    __tablename__ = 'resource_likes'
    
    id = db.Column(db.Integer, primary_key=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Notification(db.Model):
    __tablename__ = 'notifications'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.String(255), nullable=False)
    type = db.Column(db.String(50), default='info') # info, success, warning, announcement
    link = db.Column(db.String(255), nullable=True)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'message': self.message,
            'type': self.type,
            'link': self.link,
            'is_read': self.is_read,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }

class Report(db.Model):
    __tablename__ = 'reports'
    
    id = db.Column(db.Integer, primary_key=True)
    resource_id = db.Column(db.Integer, db.ForeignKey('resources.id'), nullable=False)
    reporter_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    reason = db.Column(db.String(100), nullable=False)
    details = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(20), default='pending') # pending, reviewed, resolved
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    reporter = db.relationship('User', foreign_keys=[reporter_id])

    def to_dict(self):
        return {
            'id': self.id,
            'resource': self.resource.to_dict() if self.resource else None,
            'reporter': self.reporter.to_dict() if self.reporter else None,
            'reason': self.reason,
            'details': self.details,
            'status': self.status,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }

class Announcement(db.Model):
    __tablename__ = 'announcements'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    priority = db.Column(db.String(20), default='medium') # low, medium, high
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    author = db.relationship('User', foreign_keys=[author_id])

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'priority': self.priority,
            'author_name': self.author.name if self.author else 'Admin',
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }
