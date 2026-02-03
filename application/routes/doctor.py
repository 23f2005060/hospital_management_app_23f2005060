from ..database import db
from ..models import *
from sqlalchemy.orm import joinedload 
from flask import current_app as app, jsonify, request, Blueprint
from flask_security import auth_required, roles_required, current_user, hash_password, roles_accepted
from application.extension import cache

doc = Blueprint("doctor", __name__, url_prefix="/d")

# return doctor information of logged in doctor
@doc.route("/doctor/me", methods=["GET"])
@auth_required("token")
@roles_required("doctor")
def get_logged_in_doctor():

    doctor = Doctor.query.filter_by(user_id=current_user.id).first()

    if not doctor:
        return jsonify({"message": "Doctor not found"}), 404

    return jsonify({
        "id": doctor.id,
        "name": doctor.name,
        "department": doctor.department.name if doctor.department else None
    })


# get a single doctor
@doc.route("/doctor/<int:id>", methods=["GET"])
@auth_required('token')
@roles_required('admin')
def get_doctor(id):
    doctor = Doctor.query.get_or_404(id)
    return jsonify({
        "id": doctor.id,
        "name": doctor.name,
        "dept_id": doctor.dept_id,
        "qualification": doctor.qualification,
        "experience": doctor.experience
    })


# get all doctors from the database
@doc.route("/doctors", methods=["GET"])
@auth_required('token')
@roles_required('admin')
def get_doctors():
    doctors = Doctor.query.options(joinedload(Doctor.department)).all()

    return jsonify([
        {
            "id": d.id,
            "name": d.name,
            "department": d.department.name,
            "active": d.user.active
        }
        for d in doctors
    ])

# edit/delete a doctor record
@doc.route("/doctor/<int:id>", methods=["PUT", "DELETE"])
@auth_required('token')
@roles_required('admin')
def doctor_detail(id):
    doctor = Doctor.query.get_or_404(id)

    # EDIT doctor
    if request.method == "PUT":
        data = request.get_json()

        if "name" in data:
            doctor.name = data["name"]

        if "dept_id" in data:
            doctor.dept_id = data["dept_id"]
        
        if "qualification" in data:
            doctor.qualification = data["qualification"]
        
        if "experience" in data:
            doctor.experience = data["experience"]

        db.session.commit()
        return jsonify({"message": "Doctor updated successfully"})

    # DELETE doctor (delete USER to cascade)
    if request.method == "DELETE":
        user = doctor.user   # parent
        db.session.delete(user)
        db.session.commit()
        return jsonify({"message": "Doctor and user deleted"})

# blacklist a doctor item
@doc.route("/doctor/<int:id>/blacklist", methods=["PATCH"])
@auth_required('token')
@roles_required('admin')
def blacklist_doctor(id):
    doctor = Doctor.query.get_or_404(id)

    doctor.user.active = False

    db.session.commit()

    return jsonify({"message": "Doctor blacklisted"})

# unblock a doctor
@doc.route("/doctor/<int:id>/unblock", methods=["PATCH"])
@auth_required('token')
@roles_required('admin')
def unblock_doctor(id):
    doctor = Doctor.query.get_or_404(id)

    doctor.user.active = True
    db.session.commit()

    return jsonify({"message": "Doctor unblocked"})


# create a Doctor user
@doc.route("/api/doctors", methods=["POST"])
def create_doctor():
    data = request.get_json()

    required_fields = [
        "email",
        "username",
        "password",
        "doctor_name",
        "department_id",
        "experience",
        "qualification"
    ]

    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    # Validate department
    department = Department.query.get(data["department_id"])
    if not department:
        return jsonify({"error": "Department not found"}), 404

    # Prevent duplicates
    if app.security.datastore.find_user(email=data["email"]):
        return jsonify({"error": "Email already exists"}), 409

    if app.security.datastore.find_user(username=data["username"]):
        return jsonify({"error": "Username already exists"}), 409

    try:
        # Create user via Flask-Security
        user = app.security.datastore.create_user(
            email=data["email"],
            username=data["username"],
            password=hash_password(data["password"]),
            roles = ['doctor']   # hashing handled by Flask-Security
        )

        # Create Doctor profile
        doctor = Doctor(
            name=data["doctor_name"],
            qualification = data["qualification"],
            experience = data["experience"],
            department=department,
            user=user
        )

        db.session.add(doctor)
        db.session.commit()

        return jsonify({
            "message": "Doctor created successfully",
            "doctor_id": doctor.id,
            "user_id": user.id,
            "department": department.name
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# GET doctors of a department
@doc.route("/departments/<int:dept_id>/doctors", methods=["GET"])
@auth_required("token")
@roles_accepted("patient", "admin")
@cache.cached(timeout=15)
def get_department_doctors(dept_id):
    dept = Department.query.options(joinedload(Department.doctors)) \
        .get_or_404(dept_id)

    return jsonify({
        "id": dept.id,
        "name": dept.name,
        "description": dept.description,
        "doctors": [
            {
                "id": d.id,
                "name": d.name,
                "qualification": d.qualification,
                "experience": d.experience
            }
            for d in dept.doctors
        ]
    })

# admin search doctors
@doc.route("/search", methods=["GET"])
@auth_required("token")
@roles_accepted("admin")
@cache.cached(timeout=15)
def search_doctors():
    name = request.args.get("name", "")
    dept_id = request.args.get("department_id")

    query = Doctor.query.join(Department).join(User)

    if name:
        query = query.filter(Doctor.name.ilike(f"%{name}%"))

    if dept_id:
        query = query.filter(Doctor.dept_id == int(dept_id))

    doctors = query.all()

    if not doctors:
        return jsonify({
            "data": [],
            "message": "No records found"
        })

    return jsonify({
        "data": [
            {
                "id": d.id,
                "name": d.name,
                "department": d.department.name,
                "active": d.user.active
            }
            for d in doctors
        ],
        "message": None
    })

# patient search doctors
@doc.route("/search/patient", methods=["GET"])
@auth_required("token")
@roles_accepted("patient")
@cache.cached(timeout=15)
def search_doctors_patient():
    name = request.args.get("name", "")
    dept_id = request.args.get("department_id")

    query = Doctor.query.join(Department)

    if name:
        query = query.filter(Doctor.name.ilike(f"%{name}%"))

    if dept_id:
        query = query.filter(Doctor.dept_id == int(dept_id))

    doctors = query.all()

    return jsonify({
        "doctors": [
            {
                "id": d.id,
                "name": d.name,
                "qualification": d.qualification,
                "experience": d.experience,
                "department": d.department.name
            }
            for d in doctors
        ]
    })
