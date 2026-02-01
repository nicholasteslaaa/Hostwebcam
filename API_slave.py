from fastapi import FastAPI,Form
import cv2
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
import sqlite3
import bcrypt
import socket
from dotenv import dotenv_values, set_key
from webcam_manager import webcam_stream

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
# It's better to define thecamera here, but ensure it's accessible
camera = cv2.VideoCapture(0)

def get_db():
    con = sqlite3.connect("db.sqlite3")
    con.row_factory = sqlite3.Row
    return con

def get_local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # Doesn't need to be reachable
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
    finally:
        s.close()
    return ip

ENV_PATH = "webcam-stream\.env"
API_URL = f"http://{get_local_ip()}:8000"
set_key(ENV_PATH, "VITE_CAM1", f"http://{get_local_ip()}:8000")


def table_exists(cur, table_name):
    con = get_db()
    cur = con.cursor()
    cur.execute("""
        SELECT name FROM sqlite_master
        WHERE type='table' AND name=?
    """, (table_name,))
    return cur.fetchone() is not None

def generateFrame():
    while True:
        success, frame = camera.read()

        if (not success):
            print("Failed to open camera")
        
        if (frame is not None):
            # Encode the frame as a JPEG
            # frame = cv2.flip(frame,1)
            ret, buffer = cv2.imencode(".jpg", frame)
            frame_bytes = buffer.tobytes()
            
            # Use the multipart/x-mixed-replace format
            yield (b'--frame\r\n'
                b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

# FIX: Added @ and removed the gap between decorator and function
@app.get("/cam_feed")
async def cam_feed():
    return StreamingResponse(generateFrame(), media_type="multipart/x-mixed-replace; boundary=frame")

if __name__ == "__main__":
    import uvicorn
    print(get_local_ip())
    uvicorn.run(app, host="0.0.0.0", port=8000)
    