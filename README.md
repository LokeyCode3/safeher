# SafeHer - Smart SOS & Route Safety Platform for Women

SafeHer is a full-stack web application designed to help women stay safe by providing instant SOS alerts, live location sharing, and multi-channel emergency notifications.

## Features (MVP)
*   **User Authentication**: JWT-based signup & login.
*   **One-Tap SOS**: Triggers emergency flow, shares live location.
*   **Multi-Channel Notifications**: SMS (Twilio), WhatsApp (Twilio), Email (Nodemailer), Push (Firebase).
*   **Trusted Contacts**: Manage up to 5 emergency contacts.
*   **Safety Map**: View and report unsafe incidents (Powered by Leaflet/OpenStreetMap).
*   **Live Tracking**: Real-time location updates via Socket.IO.

## Recent Updates
*   **Mapbox Removed**: Replaced with **Leaflet** & **OpenStreetMap** (free, no token required).
*   **SOS Fallback**: SOS alerts now work even if GPS/Location services fail (sends alert without coordinates).
*   **Bug Fixes**: Resolved SOS startup crashes and improved geolocation error handling.

## Tech Stack
*   **Frontend**: React, Vite, Tailwind CSS
*   **Backend**: Node.js, Express
*   **Database**: MongoDB
*   **Real-time**: Socket.IO
*   **Services**: Twilio, Nodemailer, Firebase Admin

## Prerequisites
*   Node.js (v18+)
*   MongoDB (running locally or Atlas URI)
*   Twilio Account (for SMS/WhatsApp)
*   Gmail Account (for Email - use App Password)
*   Firebase Project (for Push Notifications)

## Installation

1.  **Clone the repository**
2.  **Install Backend Dependencies**
    ```bash
    cd server
    npm install
    ```
3.  **Install Frontend Dependencies**
    ```bash
    cd client
    npm install
    ```

## Configuration
Create a `.env` file in the `server` directory (see `.env.example`):
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/safeher
JWT_SECRET=your_jwt_secret

# Twilio
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=...

# Email
EMAIL_USER=...
EMAIL_PASS=...
```

## Running the App

1.  **Start Backend**
    ```bash
    cd server
    npm start
    ```
    Runs on http://localhost:5001

2.  **Start Frontend**
    ```bash
    cd client
    npm run dev
    ```
    Runs on http://localhost:5173 (or 5174 if port busy)

## Usage
1.  Register a new account.
2.  Add Trusted Contacts (Name, Phone, Email).
3.  Go to Dashboard -> SOS Button to trigger an alert.
4.  Contacts will receive notifications with a tracking link.
