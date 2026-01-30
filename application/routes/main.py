from flask import render_template, Blueprint


entry = Blueprint("entry", __name__)

@entry.route('/', methods = ['GET'])
def home():
    return render_template('index.html')