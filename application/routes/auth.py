from ..database import db
from ..models import * 
from flask import current_app as app, jsonify, request, Blueprint
from flask_security import current_user, login_user, hash_password, verify_password

auto = Blueprint("auto", __name__, url_prefix="/auto") 

@auto.route('/login', methods=['POST'])
def user_login():
    body = request.get_json()
    username = body['username']
    password = body['password']

    if not username:
        return jsonify({
            "message" : "username is required"
        }), 400
    
    user = app.security.datastore.find_user(username=username)

    if user:
        if not user.active:
            return jsonify({
                "message" : "Access denied, contact admin"
            })
        if verify_password(password, user.password):
            if current_user:
                return jsonify({
                    "message" : "Already logged in",
                    "user" : user.username
                }), 400
            login_user(user)
            return jsonify({
                "success" : True,
                "id" : user.id,
                "username" : user.username,
                "auth-token" : user.get_auth_token(),
                "role" : user.roles[0].name
            })
        else:
            return jsonify({
                "message" : "Password is incorrect"
            }), 400
    else:
        return jsonify({
            "message" : "User not found"
        }), 404

@auto.route('/register', methods=['POST'])
def create_user():
    credentials = request.get_json()
    if not app.security.datastore.find_user(email = credentials["email"]):
        if not app.security.datastore.find_user(username = credentials["username"]):
            user = app.security.datastore.create_user(email = credentials["email"],
                                            username = credentials["username"],
                                            password = hash_password(credentials["password"]),
                                            roles = ['patient'])
            dob = datetime.strptime(credentials["dob"], "%Y-%m-%d").date()
            patient = Patient(name= credentials['name'], dob=dob, gender = Gender(credentials['gender']))
            user.patient = patient
            db.session.commit()
            return jsonify({
                "message" : "user created successfully"
            }), 201
    
    return jsonify({
        "message" : "user already exists !"
    }), 400
