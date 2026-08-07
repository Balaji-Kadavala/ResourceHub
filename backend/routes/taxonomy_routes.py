from flask import Blueprint, jsonify, request
from models import db, College, Department, Subject

taxonomy_bp = Blueprint('taxonomy', __name__, url_prefix='/api/taxonomy')

@taxonomy_bp.route('/colleges', methods=['GET'])
def get_colleges():
    colleges = College.query.order_by(College.name.asc()).all()
    return jsonify({'colleges': [c.to_dict() for c in colleges]}), 200

@taxonomy_bp.route('/departments', methods=['GET'])
def get_departments():
    college_id = request.args.get('college_id', type=int)
    query = Department.query
    if college_id:
        query = query.filter_by(college_id=college_id)
    departments = query.order_by(Department.name.asc()).all()
    return jsonify({'departments': [d.to_dict() for d in departments]}), 200

@taxonomy_bp.route('/subjects', methods=['GET'])
def get_subjects():
    department_id = request.args.get('department_id', type=int)
    semester = request.args.get('semester', type=int)
    query = Subject.query
    if department_id:
        query = query.filter_by(department_id=department_id)
    if semester:
        query = query.filter_by(semester=semester)
    subjects = query.order_by(Subject.name.asc()).all()
    return jsonify({'subjects': [s.to_dict() for s in subjects]}), 200
