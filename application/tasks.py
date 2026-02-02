from .models import *
from .utils import format_report
from .mail import send_email
from flask_security import current_user
from celery import shared_task
import datetime, csv
import requests
from datetime import date

def get_completed_appointments_for_doctor(doctor):
    today = date.today()

    # first day of current month
    start_of_month = today.replace(day=1)

    # first day of next month
    if today.month == 12:
        start_of_next_month = date(today.year + 1, 1, 1)
    else:
        start_of_next_month = date(today.year, today.month + 1, 1)

    return (
        db.session.query(Appointment)
        .join(Dateshift)
        .filter(
            Dateshift.doctor_id == doctor.id,
            Appointment.status == AppointmentStatus.COMPLETED,
            Dateshift.date >= start_of_month,
            Dateshift.date < start_of_next_month
        )
        .all()
    )


@shared_task(ignore_results = False, name = "csv_report")
def csv_report(user_id):
    treatments = (Treatment.query.join(Appointment).join(Patient)
                    .filter(Patient.user_id == user_id, Appointment.status == AppointmentStatus.COMPLETED).all())
    csv_file_name = f"Treatment_{datetime.datetime.now().strftime("%f")}.csv"
    with open(f'./static/{csv_file_name}', 'w', newline = "") as csvfile:
        sr_no = 1
        treat_csv = csv.writer(csvfile, delimiter= ",")
        treat_csv.writerow(['Sr No.', 'date', 'visit_type', 'patient_name', 'doctor_name', 'department', 'tests done', 'diagnosis', 'prescription', 'medicines'])

        for t in treatments:
            treat = [sr_no, t.appointment_date, t.visit.value, t.patient_name, t.doctor_name, t.doctor_department_name, t.tests, t.diagnosis, t.prescription, t.Medicine]
            treat_csv.writerow(treat)
            sr_no += 1
    return csv_file_name

@shared_task(ignore_results = False, name = "monthly_report")
def monthly_report():
    doctor_users = (db.session.query(User).join(Doctor).all())
    for doctor in doctor_users:
        ddata = {}
        ddata['username'] = doctor.username
        ddata['email'] = doctor.email
        doctor_treats =[]
        appointments = get_completed_appointments_for_doctor(doctor.doctor)
        for appt in appointments:
            treat = {}
            treat['date'] = appt.appointment_date
            treat['visit'] = appt.visit.value
            treat['name'] = appt.patient_name
            treat['age']  = appt.patient_age
            treat['gender'] = appt.patient_gender
            treat['tests'] = appt.tests
            treat['diagnosis'] = appt.diagnosis
            treat['prescription'] = appt.prescription
            treat['medicines'] = appt.medicine
            doctor_treats.append(treat)
        ddata['treatments'] = doctor_treats
        print(ddata)
        message = format_report('templates/mail_details.html', ddata)
        send_email(doctor.email, subject = 'Monthly Report', message = message)
    return "monthly report sent"

@shared_task(ignore_results = False, name = "daily_report")
def daily_report():
    # get all booked appointments
    appointments = (
        db.session.query(Appointment)
        .filter(
            Appointment.status == AppointmentStatus.BOOKED
        )
        .all()
    )

    for appt in appointments:

        pdata = {}
        pdata["patient_name"] = appt.patient.name
        pdata["doctor_name"] = appt.dateshift.doctor.name
        pdata["date"] = appt.dateshift.date.isoformat()
        pdata["shift"] = appt.dateshift.shift.value

        # patient email comes from User through Patient.user relationship
        # patient_email = appt.patient.user.email

        # message = format_report(
        #     "templates/daily_mail.html",
        #     pdata
        # )

        # send_email(
        #     patient_email,
        #     subject="Appointment Reminder",
        #     message=message
        # )
        text = f"""Hello {pdata["patient_name"]}, you have an appointment with Dr.{pdata["doctor_name"]}
                on {pdata["date"]} at {pdata["shift"]} hours. Please arrive 10 minutes early."""
        response = requests.post("https://chat.googleapis.com/v1/spaces/AAQATthaC4U/messages?key=AIzaSyDdI0hCZtE6vySjMm-WEfRq3CPzqKqqsHI&token=6gRIuF2CVO4KP8ApViuduH83dmqHo7zV2zbqfsXQOX0", json = {"text": text})
        print(response.status_code)
    return "daily report sent"