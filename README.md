# scaler-hackos-round2
My Scaler HackOS Round 2 project
# Sehat-Vaani 🏥
### Your Voice, Your Healthcare Access.

Sehat-Vaani is a multilingual, voice-based healthcare appointment assistant designed to make healthcare appointment access easier for elderly people, rural patients, and daily-wage workers.

The application allows users to interact through voice or text, enter patient details, select a hospital and department, and receive an appointment confirmation.

## 🚨 Problem Statement

Many people face difficulties accessing healthcare appointment services because of language barriers, limited digital literacy, and complicated online booking processes.

These challenges can particularly affect elderly people, rural communities, and daily-wage workers.

## 💡 Our Solution

Sehat-Vaani provides a simple and accessible appointment-booking experience through voice and text interaction.

Users can select their preferred language, provide their details, choose a hospital and department, and receive a booking confirmation.

## ✨ Key Features

- Multilingual interface: English, Kannada, and Hindi.
- Voice-based interaction using browser speech recognition.
- Text-based input as an alternative.
- Patient information collection.
- Hospital and department selection.
- Appointment booking and confirmation.
- SQLite database for storing appointment records.
- Docker-based application setup.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Database | SQLite |
| Voice Features | Web Speech API |
| Containerization | Docker, Docker Compose |
| Version Control | Git and GitHub |

## 🚀 How to Run the Project

### Prerequisites
- Docker Desktop
- Git

### Installation

Clone the repository:

`git clone https://github.com/divyashreer58/scaler-hackos-round2.git`

Navigate into the project:

`cd scaler-hackos-round2`

Start the application:

`docker compose up --build`

Open your browser:

`http://localhost:8000`

To stop the application:

`docker compose down`

## 🏥 Demo Information

This project currently uses simulated hospital information and demo appointment records.

It demonstrates the appointment-booking workflow and does not make real hospital bookings or provide medical diagnosis.

Voice recognition availability depends on browser support and microphone permissions.

## 🔮 Future Scope

- Integration with real hospitals and appointment systems.
- Phone-call-based appointment access.
- Additional Indian language support.
- Human assistance for users who need additional support.
- Appointment cancellation and rescheduling.
- Integration with healthcare service providers.

## 🎯 Target Users

- Elderly people
- Rural patients
- Daily-wage workers
- People who face language or digital-literacy barriers

## 👩‍💻 Project

**Project Name:** Sehat-Vaani  
**Theme:** Healthcare Access  
**Tagline:** Your Voice, Your Healthcare Access.