from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_socketio import SocketIO

WEB = Path(__file__).resolve().parent.parent / "web"
app = Flask(__name__, static_folder=str(WEB), static_url_path="")
socketio = SocketIO(app, async_mode="threading")


@app.get("/")
def index():
    return send_from_directory(WEB, "index.html")


@app.get("/health")
def health():
    return jsonify(ok=True)


if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5050, allow_unsafe_werkzeug=True)
