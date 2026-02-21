from ..database import db
from ..models import *
from sqlalchemy.orm import joinedload 
from flask import jsonify, request, Blueprint
from flask_security import auth_required, roles_required, roles_accepted, current_user
from application.extension import cache
from datetime import datetime

pat = Blueprint("patient", __name__, url_prefix="/p")

# get a single patient
@pat.route("/patient/<int:id>", methods=["GET"])
@auth_required('token')
@roles_required('admin')
def get_patient(id):
    p = Patient.query.get_or_404(id)
    return jsonify({
        "id": p.id,
        "name": p.name,
        "dob": p.dob.strftime("%Y-%m-%d"),
        "gender": p.gender.value
    })


# get all patient records from database
@pat.route("/patients", methods=["GET"])
@auth_required('token')
@roles_required('admin')
@cache.cached(timeout=10)
def get_patients():
    patients = Patient.query.all()

    return jsonify([
        {
            "id": p.id,
            "name": p.name,
            "gender": p.gender.value,
            "dob": p.dob.strftime("%Y-%m-%d"),
            "active": p.user.active
        }
        for p in patients
    ])

# edit/delete a patient record by admin
@pat.route("/patient/<int:id>", methods=["PUT", "DELETE"])
@auth_required('token')
@roles_accepted('admin')
def patient_detail(id):
    patient = Patient.query.get_or_404(id)

    if request.method == "PUT":
        data = request.get_json()
        if "name" in data:
            patient.name = data["name"]
        if "dob" in data:
            patient.dob = datetime.strptime(data["dob"], "%Y-%m-%d").date()
        if "gender" in data:
            patient.gender = Gender(data["gender"])
        db.session.commit()
        return jsonify({"message": "Patient updated"})

    if request.method == "DELETE":
        db.session.delete(patient.user)
        db.session.commit()
        return jsonify({"message": "Patient and user deleted"})



# blacklist a patient item
@pat.route("/patient/<int:id>/blacklist", methods=["PATCH"])
@auth_required('token')
@roles_required('admin')
def blacklist_patient(id):
    patient = Patient.query.get_or_404(id)

    patient.user.active = False

    db.session.commit()

    return jsonify({"message": "Patient blacklisted"})

# unblock a patient
@pat.route("/patient/<int:id>/unblock", methods=["PATCH"])
@auth_required('token')
@roles_required('admin')
def unblock_patient(id):
    patient = Patient.query.get_or_404(id)

    patient.user.active = True
    db.session.commit()

    return jsonify({"message": "Patient unblocked"})

# get/edit own profile by patient
# get logged-in patient's own profile
@pat.route("/me", methods=["GET", "PUT"])
@auth_required("token")
@roles_required("patient")
def patient_me():
    patient = Patient.query.filter_by(user_id=current_user.id).first_or_404()

    if request.method == "GET":
        return jsonify({
            "id": patient.id,
            "name": patient.name,
            "dob": patient.dob.strftime("%Y-%m-%d"),
            "gender": patient.gender.value
        })

    if request.method == "PUT":
        data = request.get_json()

        if "name" in data:
            patient.name = data["name"]
        if "dob" in data:
            patient.dob = datetime.strptime(data["dob"], "%Y-%m-%d").date()
        if "gender" in data:
            patient.gender = Gender(data["gender"])

        db.session.commit()
        return jsonify({"message": "Profile updated"})

# get list of patients who made BOOKED appointments with this doctor
@pat.route("/doctor/patients", methods=["GET"])
@auth_required("token")
@roles_required("doctor")
@cache.cached(timeout=10)
def assigned_patients():

    doctor = Doctor.query.filter_by(user_id=current_user.id).first()

    patients = (
        Patient.query
        .join(Appointment)
        .join(Dateshift)
        .filter(
            Dateshift.doctor_id == doctor.id,
            Appointment.status == AppointmentStatus.BOOKED
        )
        .distinct()
        .all()
    )

    return jsonify([
        {
            "id": p.id,
            "name": p.name,
            "age" : p.age,
            "gender" :p.gender.value
        }
        for p in patients
    ])

# get list of patients who made COMPLETED appointments with this doctor
@pat.route("/doctor/patients/completed", methods=["GET"])
@auth_required("token")
@roles_required("doctor")
@cache.cached(timeout=10)
def consulted_patients():

    doctor = Doctor.query.filter_by(user_id=current_user.id).first()

    patients = (
        Patient.query
        .join(Appointment)
        .join(Dateshift)
        .filter(
            Dateshift.doctor_id == doctor.id,
            Appointment.status == AppointmentStatus.COMPLETED
        )
        .distinct()
        .all()
    )

    return jsonify([
        {
            "id": p.id,
            "name": p.name,
            "age" : p.age,
            "gender" :p.gender.value
        }
        for p in patients
    ])

# get all treatment records  completed by a patient

@pat.route("/patients/<int:patient_id>/treatments", methods=["GET"])
@auth_required("token")
@cache.memoize(timeout=10)
def get_completed_treatments(patient_id):

    # 1️⃣ Fetch patient
    patient = Patient.query.get_or_404(patient_id)

    # 2️⃣ Fetch completed appointments with joins
    appointments = (
        db.session.query(Appointment)
        .join(Treatment)
        .join(Dateshift)
        .join(Doctor)
        .join(Department)
        .filter(
            Appointment.patient_id == patient_id,
            Appointment.status == AppointmentStatus.COMPLETED
        )
        .order_by(
        Dateshift.date.asc(),
        Dateshift.shift.asc()
        )
        .all()
    )

    # 3️⃣ Serialize response
    treatments_data = []
    for appt in appointments:
        treatment = appt.treatment
        dateshift = appt.dateshift
        doctor = dateshift.doctor
        department = doctor.department

        treatments_data.append({
            "appointment_id": appt.id,
            "date": dateshift.date.isoformat(),
            "shift": dateshift.shift.value,

            "doctor": {
                "id": doctor.id,
                "name": doctor.name,
                "qualification": doctor.qualification
            },

            "department": {
                "id": department.id,
                "name": department.name
            },

            "treatment": {
                "visit": treatment.visit.value,
                "tests": treatment.tests,
                "diagnosis": treatment.diagnosis,
                "prescription": treatment.prescription,
                "medicine": treatment.Medicine
            }
        })

    return jsonify({
        "patient": {
            "id": patient.id,
            "name": patient.name,
            "age": patient.age,
            "gender": patient.gender.value
        },
        "completed_treatments": treatments_data
    })

# search patients
@pat.route("/search", methods=["GET"])
@auth_required("token")
@roles_required("admin")
def search_patients():
    name = request.args.get("name", "")

    patients = (
        Patient.query
        .join(User)
        .filter(Patient.name.ilike(f"%{name}%"))
        .all()
    )
    if not patients:
        return jsonify({
            "data": [],
            "message": "No records found"
        })

    return jsonify({
        "data": [
            {
                "id": p.id,
                "name": p.name,
                "gender": p.gender.value,
                "dob": p.dob.strftime("%Y-%m-%d"),
                "active": p.user.active
            }
            for p in patients
        ],
        "message": None
    })