import cv2, os
from dotenv import load_dotenv
from ultralytics import YOLO
from webcam_manager import webcam_stream
model = YOLO("yolo11n.pt")

print("YOLO Reader started. Press 'q' to stop.")

camera1 = webcam_stream()

load_dotenv(dotenv_path="webcam-stream/.env")
camera2 = cv2.VideoCapture(os.getenv("VITE_CAM2"))

while True:

    # Run YOLO
    frame = camera1.get_frame()
    if (frame is not None):
        result = model(frame)
        cv2.imshow("Restored from Bin", result[0].plot())
        
    ret,frame2 = camera2.read()
    if (ret):
       result = model(frame2)
       cv2.imshow("Restored from Bin", result[0].plot())
    else:
        print("Cam2 failed to open")
                
        
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cv2.destroyAllWindows()