from flask import Flask
from application.database import db
from application.tasks import monthly_report, daily_report
from application.models import User, Role
from application.config import LocalDevelopmentConfig
from flask_security import Security, SQLAlchemyUserDatastore, hash_password
from application.routes import register_blueprints
from application.extension import cache
from application.celery_init import celery_init_app
from celery.schedules import crontab


def create_app():
    app = Flask(__name__)
    app.config.from_object(LocalDevelopmentConfig)
    db.init_app(app)
    cache.init_app(app)   # instead of Cache(app)
    datastore = SQLAlchemyUserDatastore(db, User, Role)
    app.security = Security(app, datastore)
    register_blueprints(app)
    app.app_context().push()
    return app

app = create_app()
celery = celery_init_app(app)
celery.autodiscover_tasks()

with app.app_context():
    db.create_all()
    app.security.datastore.find_or_create_role(name = "admin", description = "admin staff")
    app.security.datastore.find_or_create_role(name = "doctor", description = "employee")
    app.security.datastore.find_or_create_role(name = "patient", description = "client")
    db.session.commit()
    if not app.security.datastore.find_user(email = "user0@admin.com"):
        app.security.datastore.create_user(email = "user0@admin.com",
                                           username = "admin01",
                                           password = hash_password("1234"),
                                           roles = ['admin'])
    db.session.commit()

@celery.on_after_finalize.connect 
def setup_periodic_tasks(sender, **kwargs):
    sender.add_periodic_task(
        crontab(minute = '*/1'),
        monthly_report.s(),
    )
    sender.add_periodic_task(
        crontab(minute='*/1'),
        daily_report.s(),
    )

if __name__=="__main__":
    app.run()