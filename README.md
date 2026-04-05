# CyberRecon – IoT OSINT Security Scanner

CyberRecon is a MERN stack cybersecurity project designed for IoT OSINT security scanning.

## Project Structure

- `frontend/`: React application (Vite-based).
- `backend/`: Node.js + Express server for handling scanner data and API requests.
- `hardware/`: ESP8266 firmware code for the scanner hardware.

## Getting Started

### Backend
1. `cd backend`
2. `npm install`
3. Create a `.env` file with your configuration.
4. `npm start` (or `npm run dev` for nodemon)

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

### Hardware
- Use the Arduino IDE to upload `hardware/cyberrecon.ino` to your ESP8266 device.
