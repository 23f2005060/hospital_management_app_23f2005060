from ..database import db
from ..models import *
from flask import jsonify, Blueprint
from flask_security import auth_required, roles_required
from application.extension import cache

summ = Blueprint("summary", __name__, url_prefix="/s")

@summ.route("/summary", methods=["GET"])
@auth_required("token")
@roles_required("admin")
@cache.cached(timeout=10)
def get_summary():

    total_departments = Department.query.count()
    total_doctors = Doctor.query.count()
    total_patients = Patient.query.count()
    total_appointments = Appointment.query.count()

    total_cancelled = Appointment.query.filter(
        Appointment.status == AppointmentStatus.CANCELLED
    ).count()

    total_completed = Appointment.query.filter(
        Appointment.status == AppointmentStatus.COMPLETED
    ).count()

    return jsonify({
        "departments": total_departments,
        "doctors": total_doctors,
        "patients": total_patients,
        "appointments": total_appointments,
        "cancelled": total_cancelled,
        "completed": total_completed
    })