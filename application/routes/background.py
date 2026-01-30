from flask import Blueprint, jsonify, send_from_directory
from flask_security import current_user, auth_required, roles_required
from celery.result import AsyncResult
from ..tasks import *

bt = Blueprint("background", __name__, url_prefix="/bt")

@bt.route("/export")
@auth_required('token')
@roles_required('patient')
def export_csv():
    result = csv_report.delay(current_user.id) # async object
    return jsonify({
        "id" : result.id,
        "result" : result.result
    })

@bt.route("/csv_result/<id>")
def csv_result(id):
    res = AsyncResult(id)
    return send_from_directory('static', res.result)