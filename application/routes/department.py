from ..database import db
from ..models import *
from sqlalchemy.orm import joinedload 
from flask import current_app as app, jsonify, request, render_template, Blueprint
from flask_security import auth_required, roles_required, roles_accepted
from application.extension import cache

dep = Blueprint("department", __name__, url_prefix="/dp")

# GET all departments
@dep.route("/departments", methods=["GET"])
@auth_required('token')
@roles_accepted('admin', 'patient')
@cache.cached(timeout=10)
def get_departments():
    depts = Department.query.all()
    return jsonify([
        {"id": d.id, "name": d.name, "description": d.description}
        for d in depts
    ])

# add a new department
@dep.route("/departments", methods=["POST"])
@auth_required('token')
@roles_required('admin')
def add_department():
    data = request.json
    name = data.get("name").strip()

    # Check if department already exists
    existing = Department.query.filter_by(name=name).first()
    if existing:
        return jsonify({"message": "Department already exists"}), 400
    dept = Department(
        name=data["name"],
        description=data["description"]
    )
    db.session.add(dept)
    db.session.commit()
    return jsonify({"message": "Department added"}), 201

# delete an existing department
@dep.route("/departments/<int:id>", methods=["DELETE"])
@auth_required('token')
@roles_required('admin')
def delete_department(id):
    dept = Department.query.get_or_404(id)
    # subquery: all user ids whose doctor belongs to this department
    doctor_user_ids = (
        db.session.query(User.id)
        .join(Doctor, Doctor.user_id == User.id)
        .filter(Doctor.dept_id == id)
        .subquery()
    )
    # delete those users in ONE query
    db.session.query(User)\
        .filter(User.id.in_(doctor_user_ids))\
        .delete(synchronize_session=False)
    # now delete the department
    db.session.delete(dept)
    db.session.commit()
    return jsonify({"message": "Department and all doctor users deleted"})
