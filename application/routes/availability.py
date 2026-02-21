from flask import jsonify, request, Blueprint
from flask_security import current_user, auth_required, roles_required, roles_accepted
from datetime import datetime, date
from ..models import db, Doctor, Dateshift, Shift
from application.extension import cache

ava = Blueprint("availability", __name__, url_prefix="/ava")

# save availability
@ava.route("/doctor/availability", methods=["POST"])
@auth_required('token')
@roles_required('doctor')
def set_doctor_availability():
    if not current_user.is_authenticated:
        return jsonify({"message": "Unauthorized"}), 401

    # 🔑 Resolve doctor from logged-in user
    doctor = Doctor.query.filter_by(user_id=current_user.id).first()

    if not doctor:
        return jsonify({"message": "Doctor profile not found"}), 404

    data = request.json
    for item in data["availability"]:
        date_obj = datetime.strptime(item["date"], "%Y-%m-%d").date()
        shift_enum = Shift[item["shift"]]

        dateshift = Dateshift.query.filter_by(
            doctor_id=doctor.id,
            date=date_obj,
            shift=shift_enum
        ).first()

        if dateshift:
            dateshift.is_available = item["is_available"]
        else:
            db.session.add(Dateshift(
                doctor_id=doctor.id,
                date=date_obj,
                shift=shift_enum,
                is_available=item["is_available"]
            ))

    db.session.commit()
    return jsonify({"message": "Availability saved"})

# load availability
@ava.route("/doctor/availability", methods=["GET"])
@auth_required("token")
@roles_required("doctor")
@cache.cached(timeout=10)
def get_doctor_availability():
    doctor = Doctor.query.filter_by(user_id=current_user.id).first()

    if not doctor:
        return jsonify({"message": "Doctor profile not found"}), 404

    shifts = Dateshift.query.filter(
        Dateshift.doctor_id == doctor.id,
        Dateshift.date >= date.today(),
        Dateshift.is_available == True
    ).all()

    return jsonify([
        {
            "date": s.date.isoformat(),
            "shift": s.shift.name
        }
        for s in shifts
    ])

# display available dateshifts for patient
@ava.route("/doctor/<int:doctor_id>/availability", methods=["GET"])
@auth_required("token")
@roles_accepted("patient", "admin")
@cache.memoize(timeout = 10)
def get_doctor_availability_for_patient(doctor_id):

    shifts = (
        Dateshift.query
        .filter(
            Dateshift.doctor_id == doctor_id,
            Dateshift.date >= date.today(),
            Dateshift.is_available == True
        )
        .order_by(Dateshift.date)
        .all()
    )

    return jsonify([
        {
            "id": s.id,
            "date": s.date.isoformat(),
            "shift": s.shift.value
        }
        for s in shifts
    ])
