from fastapi import FastAPI
import cv2
from fastapi.responses import StreamingResponse
import sqlite3

app = FastAPI()

# It's better to define the camera here, but ensure it's accessible
camera = cv2.VideoCapture(0)

def generateFrame():
    while True:
        success, frame = camera.read()
        if not success:
            break
        else:
            # Encode the frame as a JPEG
            frame = cv2.flip(frame,1)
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
    uvicorn.run(app, host="0.0.0.0", port=8000)