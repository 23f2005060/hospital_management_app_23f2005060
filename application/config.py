class Config():
    DEBUG = False
    SQLALCHEMY_TRACK_MODIFICATIONS = True

class LocalDevelopmentConfig(Config):
    # configuration for database
    SQLALCHEMY_DATABASE_URI = "sqlite:///hms_v2.sqlite3"
    DEBUG = True 

    # config for security
    SECRET_KEY = "this-is-a-secret-key" # hash user creds in session
    SECURITY_PASSWORD_HASH = "bcrypt" # mechanism for hashing password
    SECURITY_PASSWORD_SALT = "this-is-a-password-salt" # helps in hashing the password
    WTF_CSRF_ENABLED = False
    SECURITY_TOKEN_AUTHENTICATION_HEADER = "Authentication-Token"
    SECURITY_ANONYMOUS_USER_DISABLED = True

    # Flask-Caching configuration with Redis
    CACHE_TYPE = 'RedisCache' 
    # CACHE_REDIS_HOST = 'localhost'  # Change if Redis is running elsewhere
    CACHE_REDIS_PORT = 6379
    # CACHE_REDIS_DB = 3
    CACHE_DEFAULT_TIMEOUT = 30  # Cache timeout in seconds <-- this
