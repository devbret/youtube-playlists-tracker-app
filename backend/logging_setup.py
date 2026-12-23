import csv
import logging
import os

from backend.config import LOG_FILE


class CustomCSVFileHandler(logging.Handler):
    def __init__(self, filename):
        super().__init__()
        self.filename = filename
        if not os.path.exists(self.filename):
            with open(self.filename, 'w', newline='') as csvfile:
                csv_writer = csv.writer(csvfile)
                csv_writer.writerow(['Timestamp', 'Time', 'Message'])

    def emit(self, record):
        log_entry = self.format(record)
        timestamp, level, message = log_entry.split(' ', 2)
        with open(self.filename, 'a', newline='') as csvfile:
            csv_writer = csv.writer(csvfile)
            csv_writer.writerow([timestamp, level, message])


def setup_logging():
    handler = CustomCSVFileHandler(LOG_FILE)
    formatter = logging.Formatter('%(asctime)s %(levelname)s: %(message)s', datefmt='%Y-%m-%d %H:%M:%S')
    handler.setFormatter(formatter)
    handler.setLevel(logging.INFO)
    logging.getLogger().addHandler(handler)
    logging.getLogger().setLevel(logging.INFO)

    log = logging.getLogger('werkzeug')
    log.disabled = True