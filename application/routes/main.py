from flask import render_template, Blueprint, current_app as app
from application.extension import cache
from datetime import datetime


entry = Blueprint("entry", __name__)

@entry.route('/', methods = ['GET'])
def home():
    return render_template('index.html')

@entry.get('/cache')
@cache.cached(timeout = 5)
def cache():
    return {
        'time' : str(datetime.now())
    }