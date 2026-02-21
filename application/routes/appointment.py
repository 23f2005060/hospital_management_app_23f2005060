from ..database import db
from ..models import *
from sqlalchemy.orm import joinedload 
from flask import jsonify, request, Blueprint
from flask_security import auth_required, roles_required, current_user, roles_accepted
from application.extension import cache


apt = Blueprint("appointment", __name__, url_prefix="/a")

# get all booked appointment records from the database
@apt.route("/appointments", methods=["GET"])
@auth_required('token')
@roles_required('admin')
@cache.cached(timeout = 10)
def upcoming_appointments():
    appointments = (
        Appointment.query
        .filter(Appointment.status == AppointmentStatus.BOOKED)
        .options(
            joinedload(Appointment.patient),
            joinedload(Appointment.dateshift)
                .joinedload(Dateshift.doctor)
                .joinedload(Doctor.department)
        )
        .all()
    )

    return jsonify([
        {
            "id": a.id,
            "patient": a.patient.name,
            "patient_id": a.patient.id,
            "doctor": a.dateshift.doctor.name,
            "department": a.dateshift.doctor.department.name,
            "status": a.status.value
        }
        for a in appointments
    ])

# get all completed appointment records from the database
@apt.route("/appointments/completed", methods=["GET"])
@auth_required('token')
@roles_required('admin')
@cache.cached(timeout= 10)
def completed_appointments():
    appointments = (
        Appointment.query
        .filter(Appointment.status == AppointmentStatus.COMPLETED)
        .options(
            joinedload(Appointment.patient),
            joinedload(Appointment.dateshift)
                .joinedload(Dateshift.doctor)
                .joinedload(Doctor.department)
        )
        .all()
    )

    return jsonify([
        {
            "id": a.id,
            "patient": a.patient.name,
            "patient_id": a.patient.id,
            "doctor": a.dateshift.doctor.name,
            "department": a.dateshift.doctor.department.name,
            "status": a.status.value
        }
        for a in appointments
    ])

# appointments related to a patient
@apt.route("/patient/appointments", methods=["GET"])
@auth_required("token")
@roles_required("patient")
@cache.cached(timeout=10)
def patient_upcoming_appointments():
    patient = Patient.query.filter_by(user_id=current_user.id).first()

    appointments = (
        Appointment.query
        .filter(
            Appointment.patient_id == patient.id,
            Appointment.status == AppointmentStatus.BOOKED
        )
        .options(
            joinedload(Appointment.dateshift)
                .joinedload(Dateshift.doctor)
                .joinedload(Doctor.department)
        )
        .all()
    )

    return jsonify([
        {
            "id": a.id,
            "doctor": a.dateshift.doctor.name,
            "department": a.dateshift.doctor.department.name,
            "date": a.dateshift.date.strftime("%d/%m/%Y"),
            "shift": a.dateshift.shift.value
        }
        for a in appointments
    ])

# book an appointment
@apt.route("/appointments", methods=["POST"])
@auth_required("token")
@roles_required("patient")
def book_appointment():

    patient = Patient.query.filter_by(user_id=current_user.id).first()
    data = request.json

    dateshift = Dateshift.query.get(data["dateshift_id"])
    if not dateshift:
        return jsonify({"message": "Invalid slot"}), 400

    existing_appointment = Appointment.query.filter_by(
        dateshift_id=dateshift.id
    ).first()

    # CASE 1: Slot was cancelled → delete and reassign
    if existing_appointment and existing_appointment.status == AppointmentStatus.CANCELLED:
        db.session.delete(existing_appointment)
        db.session.flush()  # important: clears unique constraint

    # CASE 2: Slot is still booked or completed
    elif existing_appointment:
        return jsonify({"message": "Slot already booked"}), 400

    # CASE 3: Slot availability check
    if not dateshift.is_available:
        return jsonify({"message": "Slot not available"}), 400

    # Create new appointment
    appointment = Appointment(
        patient_id=patient.id,
        dateshift_id=dateshift.id,
        status=AppointmentStatus.BOOKED
    )

    dateshift.is_available = False

    db.session.add(appointment)
    db.session.commit()

    return jsonify({"message": "Appointment booked successfully"}), 201


# cancel an appointment
@apt.route("/appointments/<int:appointment_id>/cancel", methods=["PUT"])
@auth_required("token")
@roles_accepted("patient", "doctor")
def cancel_appointment(appointment_id):
    appointment = (
        Appointment.query
        .filter_by(id=appointment_id)
        .first()
    )

    if not appointment:
        return jsonify({"message": "Appointment not found"}), 404

    if appointment.status != AppointmentStatus.BOOKED:
        return jsonify({"message": "Appointment cannot be cancelled"}), 400

    appointment.status = AppointmentStatus.CANCELLED

    appointment.dateshift.is_available = True

    db.session.commit()

    return jsonify({"message": "Appointment cancelled successfully"})

# get all appointments made to a doctor
@apt.route("/doctor/appointments", methods=["GET"])
@auth_required("token")
@roles_required("doctor")
@cache.cached(timeout=10)
def doctor_appointments():

    doctor = Doctor.query.filter_by(user_id=current_user.id).first()

    appointments = (
        Appointment.query
        .join(Dateshift)
        .filter(
            Dateshift.doctor_id == doctor.id,
            Appointment.status == AppointmentStatus.BOOKED
        )
        .options(
            joinedload(Appointment.patient),
            joinedload(Appointment.dateshift)
        )
        .all()
    )

    return jsonify([
        {
            "id": a.id,
            "patient": a.patient.name,
            "age": a.patient.age,
            "gender": a.patient.gender.value,
            "date": a.dateshift.date.strftime("%d/%m/%Y"),
            "shift": a.dateshift.shift.value,
            "status": a.status.value
        }
        for a in appointments
    ])

# create a treatment record
@apt.route("/appointments/<int:appointment_id>/treatment", methods=["POST"])
@auth_required("token")
@roles_required("doctor")
def add_treatment(appointment_id):
    appointment = Appointment.query.get_or_404(appointment_id)
    data = request.json

    treatment = Treatment(
        appointment_id=appointment.id,
        visit=Visit[data["visit"]],
        tests=data["tests"],
        diagnosis=data["diagnosis"],
        prescription=data["prescription"],
        Medicine=data["medicine"]
    )

    appointment.status = AppointmentStatus.COMPLETED

    db.session.add(treatment)
    db.session.commit()

    return jsonify({"message": "Treatment added successfully"})
