import math


def parse_video_number(value):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(number):
        return None
    return int(number) if number.is_integer() else number


def validate_playlist(data):
    if not isinstance(data, dict):
        return None, "Request body must be a JSON object"
    for field in ('game', 'youtuber', 'link'):
        value = data.get(field)
        if not isinstance(value, str) or not value.strip():
            return None, f"'{field}' is required and must be a non-empty string"
    link = data['link'].strip()
    if not link.startswith(('http://', 'https://')):
        return None, "'link' must be an http:// or https:// URL"
    video_number = parse_video_number(data.get('video_number', 1))
    if video_number is None:
        return None, "'video_number' must be a number"
    return {
        'game': data['game'].strip(),
        'video_number': video_number,
        'youtuber': data['youtuber'].strip(),
        'link': link,
    }, None