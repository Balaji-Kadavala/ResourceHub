import os
from flask import Flask, jsonify, send_from_directory, request, redirect
from flask_cors import CORS
from config import Config
from models import db, User, Resource, Subject, Department, College

def create_app():
    dist_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist'))
    app = Flask(__name__, static_folder=dist_folder, static_url_path='')
    app.config.from_object(Config)

    # Enable CORS for any localhost/127.0.0.1 origin with credentials support
    CORS(app, supports_credentials=True, origins=r".*")

    # Initialize Database
    db.init_app(app)

    # Ensure upload directories exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs(app.config['AVATAR_FOLDER'], exist_ok=True)
    os.makedirs(app.config['RESOURCE_FOLDER'], exist_ok=True)

    # Register Blueprints
    from routes.auth_routes import auth_bp
    from routes.taxonomy_routes import taxonomy_bp
    from routes.resource_routes import resource_bp
    from routes.comment_routes import comment_bp
    from routes.moderator_routes import mod_bp
    from routes.admin_routes import admin_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(taxonomy_bp)
    app.register_blueprint(resource_bp)
    app.register_blueprint(comment_bp)
    app.register_blueprint(mod_bp)
    app.register_blueprint(admin_bp)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'online', 'app': 'Student Resource Hub API'}), 200

    @app.route('/api/leaderboard', methods=['GET'])
    def get_leaderboard():
        users = User.query.filter_by(status='Active')\
            .order_by(User.reputation_score.desc()).limit(20).all()
            
        leaderboard_data = []
        for rank, u in enumerate(users, start=1):
            uploads_count = len(u.resources)
            data = u.to_dict()
            data['rank'] = rank
            data['uploads_count'] = uploads_count
            leaderboard_data.append(data)

        return jsonify({'leaderboard': leaderboard_data}), 200

    # Serve static avatars and resource files
    @app.route('/uploads/avatars/<filename>')
    def uploaded_avatar(filename):
        return send_from_directory(app.config['AVATAR_FOLDER'], filename)

    @app.route('/uploads/resources/<filename>')
    def uploaded_resource(filename):
        return send_from_directory(app.config['RESOURCE_FOLDER'], filename)

    # Catch-all route to serve compiled React SPA
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_frontend(path):
        if path.startswith('api/') or path.startswith('uploads/'):
            return jsonify({'error': 'Not Found'}), 404
            
        if dist_folder and os.path.exists(os.path.join(dist_folder, 'index.html')):
            if path != "" and os.path.exists(os.path.join(dist_folder, path)):
                return send_from_directory(dist_folder, path)
            return send_from_directory(dist_folder, 'index.html')
            
        return """
        <!DOCTYPE html>
        <html>
        <head><title>Student Resource Hub API</title></head>
        <body style="font-family:sans-serif; text-align:center; padding:3rem; background:#0f172a; color:#fff;">
            <h2>🚀 Student Resource Hub API Server</h2>
            <p>API Server is running on port 5000.</p>
        </body>
        </html>
        """

    return app

app = create_app()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    print("[SERVER] Starting Student Resource Hub Flask REST API on http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
