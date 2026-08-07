import os
import sys
from app import create_app
from models import db, User, College, Department, Subject, Resource, Comment, Rating, Bookmark, Download, ResourceLike, Announcement, Notification

def seed_database():
    app = create_app()
    with app.app_context():
        print("[+] Re-creating database tables...")
        db.drop_all()
        db.create_all()

        # 1. Seed Colleges
        c1 = College(name="Stanford Institute of Technology", code="SIT")
        c2 = College(name="MIT School of Computer Science", code="MITSCS")
        c3 = College(name="Oxford College of Engineering", code="OCE")
        db.session.add_all([c1, c2, c3])
        db.session.commit()

        # 2. Seed Departments
        d1 = Department(name="Computer Science & Engineering", code="CSE", college_id=c1.id)
        d2 = Department(name="Information Technology", code="IT", college_id=c1.id)
        d3 = Department(name="Electronics & Communication", code="ECE", college_id=c1.id)
        d4 = Department(name="Data Science & AI", code="DSAI", college_id=c2.id)
        db.session.add_all([d1, d2, d3, d4])
        db.session.commit()

        # 3. Seed Subjects
        subjects_data = [
            ("Data Structures & Algorithms", "CS201", 3, d1.id),
            ("Database Management Systems", "CS301", 4, d1.id),
            ("Operating Systems", "CS302", 4, d1.id),
            ("Computer Networks", "CS401", 5, d1.id),
            ("Machine Learning Fundamentals", "DS501", 5, d4.id),
            ("Web Development & Microservices", "IT305", 4, d2.id),
            ("Digital Signal Processing", "EC402", 5, d3.id),
            ("Object-Oriented Programming in Java", "CS102", 2, d1.id)
        ]
        subjects = []
        for name, code, sem, dept_id in subjects_data:
            s = Subject(name=name, code=code, semester=sem, department_id=dept_id)
            db.session.add(s)
            subjects.append(s)
        db.session.commit()

        # 4. Seed Users
        print("[+] Creating demo users...")
        admin = User(
            name="Alex Mercer (Admin)",
            email="admin@hub.edu",
            role="Admin",
            college="Stanford Institute of Technology",
            department="Computer Science & Engineering",
            semester=8,
            bio="Platform Administrator & Lead System Engineer.",
            reputation_score=500
        )
        admin.set_password("admin123")

        mod = User(
            name="Sarah Connor (Moderator)",
            email="mod@hub.edu",
            role="Moderator",
            college="Stanford Institute of Technology",
            department="Information Technology",
            semester=6,
            bio="Resource Quality Coordinator & Content Moderator.",
            reputation_score=350
        )
        mod.set_password("mod123")

        student1 = User(
            name="David Miller",
            email="student@hub.edu",
            role="Student",
            college="Stanford Institute of Technology",
            department="Computer Science & Engineering",
            semester=4,
            bio="4th sem CSE enthusiast building open-source developer tools.",
            reputation_score=185
        )
        student1.set_password("student123")

        student2 = User(
            name="Elena Rostova",
            email="elena@hub.edu",
            role="Student",
            college="MIT School of Computer Science",
            department="Data Science & AI",
            semester=5,
            bio="AI researcher and data visualization lover.",
            reputation_score=240
        )
        student2.set_password("student123")

        db.session.add_all([admin, mod, student1, student2])
        db.session.commit()

        # 5. Create sample files in upload directory
        resource_dir = app.config['RESOURCE_FOLDER']
        os.makedirs(resource_dir, exist_ok=True)

        sample_files_content = {
            "dsa_complete_lecture_notes.pdf": "%PDF-1.5 Sample Data Structures & Algorithms Handwritten Lecture Notes\nSection 1: Trees and Graphs...",
            "dbms_sql_cheatsheet.pdf": "%PDF-1.5 Comprehensive SQL Query Cheatsheet & Normalization Guide...",
            "operating_systems_lab_manual.pdf": "%PDF-1.5 OS Lab Manual: Process Synchronization & Semaphore Implementation...",
            "machine_learning_cheatsheet.docx": "Machine Learning Supervised vs Unsupervised Algorithms Summary...",
            "web_dev_full_project.zip": "PK\x03\x04 Sample ZIP archive containing full stack React & Node boilerplate code...",
            "java_oop_presentation.ppt": "Java OOP 4 Pillars: Encapsulation, Abstraction, Inheritance, Polymorphism..."
        }

        created_resources = []
        for filename, content in sample_files_content.items():
            filepath = os.path.join(resource_dir, filename)
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            
            ext = filename.rsplit('.', 1)[-1].upper()
            file_type = 'PDF' if ext == 'PDF' else ('DOCX' if ext == 'DOCX' else ('ZIP' if ext == 'ZIP' else 'PPT'))

            res = Resource(
                title=filename.replace('_', ' ').replace('.pdf', '').replace('.docx', '').replace('.zip', '').replace('.ppt', '').title(),
                description=f"Comprehensive study material for exams and lab assignments. Includes solved examples, diagrammatic breakdowns, and key definitions for {filename}.",
                uploader_id=student1.id if 'dsa' in filename or 'dbms' in filename else student2.id,
                subject_id=subjects[0].id if 'dsa' in filename else (subjects[1].id if 'dbms' in filename else subjects[2].id),
                department_id=d1.id,
                semester=4,
                academic_year="2025-2026",
                file_path=filename,
                file_name=filename,
                file_type=file_type,
                file_size=1024 * 450, # ~450KB
                tags="notes,exam,cheatsheet,lab,lecture",
                college="Stanford Institute of Technology",
                author="David Miller",
                visibility="public",
                status="approved",
                views_count=142,
                downloads_count=38,
                likes_count=19,
                avg_rating=4.8,
                ratings_count=5
            )
            db.session.add(res)
            created_resources.append(res)

        db.session.commit()

        # 6. Seed Comments & Ratings
        if created_resources:
            c1_comment = Comment(
                resource_id=created_resources[0].id,
                user_id=student2.id,
                content="This DSA handwritten note saved my mid-sem exam! Clean code for Graph BFS and DFS."
            )
            db.session.add(c1_comment)
            db.session.commit()

            c2_reply = Comment(
                resource_id=created_resources[0].id,
                user_id=student1.id,
                parent_id=c1_comment.id,
                content="Glad it helped, Elena! Let me know if you need the Dynamic Programming section updated."
            )
            db.session.add(c2_reply)

            r1 = Rating(resource_id=created_resources[0].id, user_id=student2.id, rating_score=5, review="10/10 quality notes!")
            bm1 = Bookmark(resource_id=created_resources[0].id, user_id=student1.id)
            db.session.add_all([r1, bm1])
            db.session.commit()

        # 7. Seed Announcements & Notifications
        ann = Announcement(
            title="Welcome to Student Resource Hub 2.0!",
            content="We are thrilled to launch the new React-powered platform with high-speed document previewers, instant search, and real-time moderation.",
            priority="high",
            author_id=admin.id
        )
        notif = Notification(
            user_id=student1.id,
            message="Welcome to Student Resource Hub! Start browsing or uploading your study materials.",
            type="info"
        )
        db.session.add_all([ann, notif])
        db.session.commit()

        print("[SUCCESS] Database successfully seeded with demo accounts & sample resources!")
        print("--------------------------------------------------")
        print("Demo Logins:")
        print("   - Admin: admin@hub.edu | Pass: admin123")
        print("   - Moderator: mod@hub.edu | Pass: mod123")
        print("   - Student: student@hub.edu | Pass: student123")
        print("--------------------------------------------------")

if __name__ == '__main__':
    seed_database()
