import os

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
PLAYLISTS_FILE = os.path.join(BASE_DIR, 'playlists.json')
LOG_FILE = os.path.join(BASE_DIR, 'app_log.csv')