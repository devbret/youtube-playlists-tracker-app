import csv
import logging
import time
import uuid

from flask import Blueprint, jsonify, render_template, request, send_from_directory

from backend.config import BASE_DIR, LOG_FILE
from backend.storage import find_playlist, load_playlists, playlists_lock, save_playlists, sort_playlists
from backend.validation import parse_video_number, validate_playlist

bp = Blueprint('main', __name__)


def log_request_info():
    logging.info(f"Incoming request: {request.method} {request.url} from {request.remote_addr}")
    logging.debug(f"Request headers: {request.headers}")
    logging.debug(f"Request body: {request.get_data()}")


def log_response_info(response):
    logging.info(f"Response status: {response.status_code} for {request.method} {request.url}")
    if not response.direct_passthrough:
        logging.debug(f"Response size: {len(response.get_data())} bytes")
    else:
        logging.debug("Response is in direct passthrough mode; size logging skipped.")
    return response


@bp.route('/')
def index():
    logging.info('Accessed home page.')
    return render_template('index.html')


@bp.route('/network')
def network():
    logging.info('Accessed network graph page.')
    return render_template('network.html')


@bp.route('/analytics')
def analytics():
    logging.info('Accessed analytics page.')
    return render_template('analytics.html')


@bp.route('/data/app_log.csv')
def get_log_csv():
    logging.info("Serving CSV file: app_log.csv")
    return send_from_directory(BASE_DIR, 'app_log.csv')


@bp.route('/api/search_log', methods=['POST'])
def log_search():
    search_data = request.get_json(silent=True) or {}
    search_term = search_data.get('search_term', '')
    logging.info(f"Search term used: {search_term}")
    return jsonify({"success": True}), 200


@bp.route('/api/playlists', methods=['GET', 'POST'])
def playlists():
    start_time = time.time()
    if request.method == 'GET':
        with playlists_lock:
            playlists = load_playlists()
        playlists['playlists'] = sort_playlists(playlists['playlists'])
        logging.info(f"GET request to /api/playlists, returning {len(playlists['playlists'])} playlists")
        response = jsonify(playlists)
    elif request.method == 'POST':
        new_playlist, error = validate_playlist(request.get_json(silent=True))
        if new_playlist is None:
            logging.warning(f"Invalid POST request to /api/playlists: {error}")
            return jsonify({"success": False, "error": error}), 400
        new_playlist['id'] = uuid.uuid4().hex
        logging.info(f"POST request to /api/playlists with new playlist data: {new_playlist['game']} by {new_playlist['youtuber']}")
        with playlists_lock:
            playlists = load_playlists()
            playlists['playlists'].append(new_playlist)
            playlists['playlists'] = sort_playlists(playlists['playlists'])
            save_playlists(playlists)
        logging.info(f"Added new playlist: {new_playlist['game']} by {new_playlist['youtuber']}")
        response = jsonify({"success": True, "playlist": new_playlist}), 200

    end_time = time.time()
    logging.debug(f"Processing time for /api/playlists: {end_time - start_time:.4f} seconds")
    return response


@bp.route('/api/playlists/<playlist_id>', methods=['PUT'])
def update_playlist(playlist_id):
    start_time = time.time()
    request_data = request.get_json(silent=True) or {}
    new_video_number = parse_video_number(request_data.get('video_number'))
    if new_video_number is None:
        logging.warning(f"Invalid video number for PUT request to /api/playlists/{playlist_id}")
        return jsonify({"success": False, "error": "'video_number' must be a number"}), 400

    with playlists_lock:
        playlists = load_playlists()
        playlist = find_playlist(playlists, playlist_id)
        if playlist:
            old_video_number = playlist['video_number']
            playlist['video_number'] = new_video_number
            save_playlists(playlists)

    if playlist:
        logging.info(f"Updated playlist '{playlist['game']}' by '{playlist['youtuber']}' with id {playlist_id} from video number {old_video_number} to {new_video_number}")
        response = jsonify({"success": True, "playlist": playlist}), 200
    else:
        logging.warning(f"Unknown playlist id {playlist_id} for PUT request to /api/playlists")
        response = jsonify({"success": False, "error": "Playlist not found"}), 404

    end_time = time.time()
    logging.debug(f"Processing time for PUT /api/playlists/{playlist_id}: {end_time - start_time:.4f} seconds")
    return response


@bp.route('/api/playlists/<playlist_id>', methods=['DELETE'])
def delete_playlist(playlist_id):
    start_time = time.time()
    with playlists_lock:
        playlists = load_playlists()
        deleted_playlist = find_playlist(playlists, playlist_id)
        if deleted_playlist:
            playlists['playlists'].remove(deleted_playlist)
            save_playlists(playlists)

    if deleted_playlist:
        logging.info(f"Deleted playlist '{deleted_playlist['game']}' by '{deleted_playlist['youtuber']}' with id {playlist_id}")
        response = jsonify({"success": True}), 200
    else:
        logging.warning(f"Unknown playlist id {playlist_id} for DELETE request to /api/playlists")
        response = jsonify({"success": False, "error": "Playlist not found"}), 404

    end_time = time.time()
    logging.debug(f"Processing time for DELETE /api/playlists/{playlist_id}: {end_time - start_time:.4f} seconds")
    return response


@bp.route('/api/playlists/delete_by_game', methods=['DELETE'])
def delete_playlists_by_game():
    start_time = time.time()
    data = request.get_json(silent=True) or {}
    game = data.get('game')

    if not game:
        logging.warning("DELETE request to /api/playlists/delete_by_game with missing game parameter")
        return jsonify({"success": False, "error": "Missing game"}), 400

    with playlists_lock:
        playlists = load_playlists()
        initial_length = len(playlists['playlists'])
        playlists['playlists'] = [p for p in playlists['playlists'] if p['game'] != game]
        deleted_any = len(playlists['playlists']) < initial_length
        if deleted_any:
            save_playlists(playlists)

    if deleted_any:
        logging.info(f"Deleted playlists for game '{game}'")
        response = jsonify({"success": True}), 200
    else:
        logging.warning(f"No matching playlists found for game '{game}'")
        response = jsonify({"success": False, "error": "No matching playlists found"}), 400

    end_time = time.time()
    logging.debug(f"Processing time for DELETE /api/playlists/delete_by_game: {end_time - start_time:.4f} seconds")
    return response


@bp.route('/api/query_logs', methods=['POST'])
def query_logs():
    data = request.get_json(silent=True) or {}
    game_title = data.get('game')
    if not game_title:
        return jsonify({"success": False, "error": "No game title provided."}), 400

    game = game_title.lower()
    event_markers = [
        (f"added new playlist: {game} by ", "added"),
        (f"updated playlist '{game}' by ", "updated"),
        (f"deleted playlist '{game}' by ", "deleted"),
        (f"deleted playlists for game '{game}'", "bulk_deleted"),
    ]
    search_marker = "search term used: "

    results = []
    try:
        with open(LOG_FILE, 'r') as csvfile:
            reader = csv.DictReader(csvfile)
            for row in reader:
                message = row['Message'].lower()
                event = next(
                    (name for marker, name in event_markers if marker in message),
                    None,
                )
                if event is None and search_marker in message:
                    search_term = message.split(search_marker, 1)[1]
                    if game in search_term:
                        event = "searched"
                if event:
                    results.append({
                        "timestamp": row['Timestamp'],
                        "time": row['Time'],
                        "message": row['Message'],
                        "event": event,
                    })
    except Exception as e:
        logging.error(f"Error reading log file: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

    return jsonify({"success": True, "logs": results}), 200


def page_not_found(e):
    logging.error(f"404 error occurred: {e}")
    return jsonify({"error": "Not found"}), 404


def internal_server_error(e):
    logging.error(f"500 error occurred: {e}")
    return jsonify({"error": "Internal server error"}), 500