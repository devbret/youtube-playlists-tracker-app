import json
import logging
import os
import threading
import uuid

from backend.config import PLAYLISTS_FILE
from backend.validation import parse_video_number

playlists_lock = threading.Lock()


def normalize_playlists(playlists):
    changed = False
    for playlist in playlists:
        if not playlist.get('id'):
            playlist['id'] = uuid.uuid4().hex
            changed = True
        video_number = playlist.get('video_number')
        if not isinstance(video_number, (int, float)):
            parsed = parse_video_number(video_number)
            if parsed is not None:
                playlist['video_number'] = parsed
                changed = True
    return changed


def load_playlists():
    logging.debug("Loading playlists from playlists.json")
    if not os.path.exists(PLAYLISTS_FILE):
        logging.debug("playlists.json not found, creating a new one.")
        save_playlists({'playlists': []})
    with open(PLAYLISTS_FILE) as f:
        playlists = json.load(f)
    if normalize_playlists(playlists['playlists']):
        logging.info("Normalized playlists: assigned missing ids and coerced video numbers.")
        save_playlists(playlists)
    logging.debug(f"Loaded {len(playlists['playlists'])} playlists")
    return playlists


def save_playlists(playlists):
    logging.debug(f"Saving {len(playlists['playlists'])} playlists to playlists.json")
    temp_file = PLAYLISTS_FILE + '.tmp'
    with open(temp_file, 'w') as f:
        json.dump(playlists, f, indent=4)
    os.replace(temp_file, PLAYLISTS_FILE)
    logging.debug("Playlists saved successfully.")


def sort_playlists(playlists):
    logging.debug("Sorting playlists")
    sorted_playlists = sorted(playlists, key=lambda x: (x['game'].lower(), x['youtuber'].lower()))
    logging.debug("Playlists sorted successfully.")
    return sorted_playlists


def find_playlist(playlists, playlist_id):
    return next((p for p in playlists['playlists'] if p.get('id') == playlist_id), None)