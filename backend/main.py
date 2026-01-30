from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# Allow frontend to call backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Emergency data structure
class Emergency(BaseModel):
    name: str
    age: int | None = None
    emergencyType: str
    location: dict

# Test route
@app.get("/")
def root():
    return {"status": "Smart Ambulance Backend Running"}

# Receive emergency
@app.post("/emergency")
def receive_emergency(data: Emergency):
    print("🚨 NEW EMERGENCY")
    print("Name:", data.name)
    print("Age:", data.age)
    print("Type:", data.emergencyType)
    print("Location:", data.location)

    return {
        "message": "Ambulance dispatched",
        "status": "ok"
    }
