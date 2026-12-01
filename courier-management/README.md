# SwiftTrack — Courier Management System (Task ID: 25)

A complete Full-Stack **Courier Management System** built using **React.js, Node.js, Express.js, and MongoDB (Mongoose)** with **JWT Authentication** and **bcryptjs**.

## Features & Modules
1. **Admin Login (`/login`)** — Email & password validation, bcryptjs verification, JWT authentication, and protected admin routes.
2. **Admin Dashboard (`/admin/dashboard`)** — Live MongoDB counts for Total, Pending, In Transit, and Delivered parcels, plus Recent Parcel Details.
3. **Parcel Booking (`/admin/book`)** — Booking form with automatic unique Tracking ID (`CMS-YYYY-XXXXXX`) generation saved to MongoDB.
4. **Parcel Tracking (`/`, `/track`, `/admin/track`)** — Public & admin tracking search by Tracking ID displaying sender/receiver details, status badge, 5-step progress bar, and shipment activity log.
5. **Pickup Scheduling (`/admin/pickups`)** — Schedule doorstep pickups (standalone or linked to an existing parcel), select pickup date & time slot, and update pickup statuses (`Scheduled`, `Completed`, `Cancelled`).
6. **Delivery Management (`/admin/deliveries`)** — Search/filter parcels and update delivery status (`Booked`, `Picked Up`, `In Transit`, `Out for Delivery`, `Delivered`, `Cancelled`) with optional hub location saved to MongoDB.

## Demo Admin Credentials
- **Email:** `admin@courier.com`
- **Password:** `Admin@123`

## Quick Start

### 1. Configure MongoDB
Open `backend/.env` and set `MONGO_URI`:
- **Local MongoDB:** `mongodb://127.0.0.1:27017/courier_management`
- **MongoDB Atlas:** `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/courier_management?retryWrites=true&w=majority`

### 2. Install & Run Backend
```bash
cd backend
npm install
node seedAdmin.js
npm start
```

### 3. Install & Run Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
