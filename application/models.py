from .database import db
from flask_security import UserMixin, RoleMixin
from enum import Enum
from datetime import date, time, datetime

from enum import Enum

class Shift(Enum):
    MORNING = "08:00 - 12:00"
    EVENING = "16:00 - 21:00"

class Visit(Enum):
    INPERSON = "In person"
    ONLINE = "Online"

class Gender(Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"

class AppointmentStatus(Enum):
    BOOKED = "booked"
    CANCELLED = "cancelled"
    COMPLETED = "completed"


class User(db.Model, UserMixin):
    # required for flask security
    id = db.Column(db.Integer, primary_key = True)
    email = db.Column(db.String, unique = True, nullable = False)
    username = db.Column(db.String, unique = True, nullable = False)
    password = db.Column(db.String, nullable = False)
    fs_uniquifier = db.Column(db.String, unique = True, nullable = False)
    active = db.Column(db.Boolean, nullable = False, default=True)
    roles = db.relationship('Role', backref = 'users', secondary = 'users_roles')
    # extra
    doctor = db.relationship('Doctor', uselist=False, cascade='all, delete-orphan',backref=db.backref('user', uselist=False))
    patient = db.relationship('Patient', uselist=False, cascade='all, delete-orphan',backref=db.backref('user', uselist=False))

class Role(db.Model, RoleMixin):
    id = db.Column(db.Integer, primary_key = True)
    name = db.Column(db.String, unique = True, nullable = False)
    description = db.Column(db.String)

# many-to-many
class UsersRoles(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id', ondelete='CASCADE'), nullable=False)
    role_id = db.Column(db.Integer, db.ForeignKey('role.id', ondelete='CASCADE'), nullable=False)

class Department(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    name = db.Column(db.String, unique = True, nullable = False)
    description = db.Column(db.Text, nullable=True)
    doctors = db.relationship('Doctor', backref='department',cascade='all, delete-orphan')

class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id', ondelete='CASCADE'), unique=True)
    name = db.Column(db.String, unique = True, nullable = False)
    qualification = db.Column(db.String, unique = True, nullable = False)
    experience = db.Column(db.String, unique = True, nullable = False)
    dept_id = db.Column(db.Integer, db.ForeignKey('department.id', ondelete='CASCADE'), nullable=False)

    dateshifts = db.relationship('Dateshift', backref='doctor' ,cascade='all, delete-orphan')

    

class Patient(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id', ondelete='CASCADE'), unique=True)
    name = db.Column(db.String, unique = True, nullable = False)
    dob = db.Column(db.Date, nullable=False)
    gender = db.Column(db.Enum(Gender), nullable=False)

    appointments = db.relationship('Appointment', backref='patient' ,cascade='all, delete-orphan')
    @property
    def age(self):
        today = date.today()
        return (today.year - self.dob.year- ((today.month, today.day) < (self.dob.month, self.dob.day)))

class Dateshift(db.Model):
    id = db.Column(db.Integer, primary_key = True)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id', ondelete='CASCADE'), nullable=False)
    date = db.Column(db.Date, nullable=False)
    shift = db.Column(db.Enum(Shift), nullable=False)
    is_available = db.Column(db.Boolean, default=True)
    
    appointments = db.relationship('Appointment', uselist=False, backref=db.backref("dateshift", uselist=False) ,cascade='all, delete-orphan')
    __table_args__ = (db.UniqueConstraint("doctor_id", "date", "shift", name="uq_doctor_date_shift"),) # this ',' comma at the end is important


class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id', ondelete='CASCADE'), nullable=False)
    dateshift_id = db.Column(db.Integer, db.ForeignKey('dateshift.id', ondelete='CASCADE'), unique=True, nullable=False)
    status = db.Column(db.Enum(AppointmentStatus), nullable=False, default=AppointmentStatus.BOOKED)
    treatment = db.relationship('Treatment', uselist=False, backref=db.backref("appointment", uselist=False), cascade="all, delete-orphan")

    @property
    def appointment_date(self):
        return self.dateshift.date

    @property
    def visit(self):
        return self.treatment.visit if self.treatment else None

    @property
    def patient_name(self):
        return self.patient.name

    @property
    def patient_age(self):
        return self.patient.age

    @property
    def patient_gender(self):
        return self.patient.gender.value

    @property
    def tests(self):
        return self.treatment.tests if self.treatment else None

    @property
    def diagnosis(self):
        return self.treatment.diagnosis if self.treatment else None

    @property
    def prescription(self):
        return self.treatment.prescription if self.treatment else None

    @property
    def medicine(self):
        return self.treatment.Medicine if self.treatment else None


class Treatment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    appointment_id = db.Column(db.Integer, db.ForeignKey('appointment.id', ondelete='CASCADE'), unique=True, nullable=False)
    visit = db.Column(db.Enum(Visit), nullable=False)
    tests = db.Column(db.Text, nullable=False)
    diagnosis = db.Column(db.Text, nullable=False)
    prescription = db.Column(db.Text, nullable=False)
    Medicine = db.Column(db.Text, nullable=False)
    # --------- Derived properties ---------

    @property
    def appointment_date(self):
        return self.appointment.dateshift.date

    @property
    def patient_name(self):
        return self.appointment.patient.name

    @property
    def doctor_name(self):
        return self.appointment.dateshift.doctor.name

    @property
    def doctor_department_name(self):
        return self.appointment.dateshift.doctor.department.name