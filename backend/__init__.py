from flask import Flask

from backend import routes
from backend.config import BASE_DIR
from backend.logging_setup import setup_logging


def create_app():
    setup_logging()
    app = Flask(__name__, root_path=BASE_DIR)
    app.before_request(routes.log_request_info)
    app.after_request(routes.log_response_info)
    app.register_blueprint(routes.bp)
    app.errorhandler(404)(routes.page_not_found)
    app.errorhandler(500)(routes.internal_server_error)
    return app