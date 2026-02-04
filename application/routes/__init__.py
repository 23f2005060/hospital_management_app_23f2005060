from .main import entry
from .auth import auto
from .doctor import doc
from .patient import pat
from .department import dep
from .appointment import apt
from .availability import ava
from .background import bt
from .summary import summ

def register_blueprints(app):
    app.register_blueprint(ava)
    app.register_blueprint(auto)
    app.register_blueprint(bt)
    app.register_blueprint(doc)
    app.register_blueprint(pat)
    app.register_blueprint(apt)
    app.register_blueprint(dep)
    app.register_blueprint(entry)
    app.register_blueprint(summ)
