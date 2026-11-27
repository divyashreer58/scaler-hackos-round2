


from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from datetime import date
from pathlib import Path
import sqlite3

app = FastAPI(
    title="Sehat-Vaani",
    description="Multilingual Healthcare Appointment Assistant"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SQLite database file
import os

DATABASE = Path(
    os.getenv(
        "DATABASE_PATH",
        str(Path(__file__).with_name("sehat_vaani.db"))
    )
)

DATABASE.parent.mkdir(parents=True, exist_ok=True)


def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


# Create the appointments table
def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS appointments (
                booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_name TEXT NOT NULL,
                age INTEGER NOT NULL,
                department TEXT NOT NULL,
                hospital TEXT NOT NULL,
                appointment_date TEXT NOT NULL,
                status TEXT NOT NULL
            )
        """)


initialize_database()


# Demo hospital information
hospitals = [
    {"id": 1, "name": "Mysuru General Hospital"},
    {"id": 2, "name": "City Care Hospital"},
    {"id": 3, "name": "Community Health Centre"}
]

departments = [
    "General Medicine",
    "Pediatrics",
    "Gynecology",
    "Orthopedics"
]


class Appointment(BaseModel):
    patient_name: str = Field(min_length=2, max_length=100)
    age: int = Field(ge=1, le=120)
    department: str
    hospital: str
    appointment_date: date

    @field_validator("patient_name")
    @classmethod
    def validate_name(cls, value):
        if not value.strip():
            raise ValueError("Patient name cannot be empty")
        return value.strip()

    @field_validator("appointment_date")
    @classmethod
    def validate_date(cls, value):
        if value < date.today():
            raise ValueError("Appointment date cannot be in the past")
        return value

    @field_validator("department")
    @classmethod
    def validate_department(cls, value):
        if value not in departments:
            raise ValueError("Invalid department selected")
        return value

    @field_validator("hospital")
    @classmethod
    def validate_hospital(cls, value):
        valid_hospitals = [hospital["name"] for hospital in hospitals]
        if value not in valid_hospitals:
            raise ValueError("Invalid hospital selected")
        return value


@app.get("/health")
def home():
    return {
        "message": "Welcome to Sehat-Vaani!",
        "status": "Backend is running"
    }


@app.get("/hospitals")
def get_hospitals():
    return hospitals


@app.get("/departments")
def get_departments():
    return departments


@app.post("/book")
def book_appointment(appointment: Appointment):
    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO appointments
            (patient_name, age, department, hospital,
             appointment_date, status)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            appointment.patient_name,
            appointment.age,
            appointment.department,
            appointment.hospital,
            appointment.appointment_date,
            "Confirmed (Demo)"
        ))

        booking_id = cursor.lastrowid

    return {
        "booking_id": booking_id,
        "patient": appointment.patient_name,
        "age": appointment.age,
        "department": appointment.department,
        "hospital": appointment.hospital,
        "date": appointment.appointment_date,
        "status": "Confirmed (Demo)"
    }


@app.get("/bookings")
def get_bookings():
    with get_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM appointments ORDER BY booking_id DESC"
        ).fetchall()

    return [dict(row) for row in rows]


FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

app.mount(
    "/",
    StaticFiles(directory=FRONTEND_DIR, html=True),
    name="frontend"
)