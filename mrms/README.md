# CareTrack MRMS — Medical Record Management System
**Unit 25: Full Stack Development (Practice) | Student ID: 250011**

## Tech Stack
- **Frontend:** React 18, React Router v6, Axios
- **Backend:** Node.js, Express 4, JWT (jsonwebtoken), bcryptjs
- **Database:** JSON flat files (no external DB required)

## Project Structure
```
mrms/
├── backend/
│   ├── data/           ← JSON database files
│   │   ├── users.json
│   │   ├── doctors.json
│   │   ├── patients.json
│   │   └── diseases.json
│   ├── middleware/
│   │   ├── auth.js     ← JWT authentication & role guard
│   │   └── db.js       ← JSON read/write helpers
│   ├── routes/
│   │   ├── auth.js     ← POST /api/auth/login
│   │   ├── doctors.js  ← CRUD /api/doctors
│   │   ├── patients.js ← CRUD /api/patients
│   │   ├── diseases.js ← CRUD /api/diseases
│   │   └── dashboard.js← GET  /api/dashboard
│   └── server.js
└── frontend/
    └── src/
        ├── api/client.js        ← Axios instance with JWT interceptor
        ├── context/AuthContext.js
        ├── components/
        │   ├── Icons.js
        │   ├── Layout.js
        │   ├── Modal.js
        │   └── Sidebar.js
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Doctors.js
            ├── Patients.js
            ├── PatientProfile.js
            └── Diseases.js

## How to Run

### 1. Backend
```bash
cd backend
npm install
node server.js
# Runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

## Login Credentials
| Role       | Email                       | Password   |
|------------|-----------------------------|------------|
| Admin      | admin@caretrack.com         | admin123   |
| Clinician  | clinician@caretrack.com     | clinic123  |

## Role Permissions
| Feature              | Admin | Clinician |
|----------------------|-------|-----------|
| View Dashboard       | ✅    | ✅        |
| View Patients        | ✅    | ✅        |
| Edit Patients        | ✅    | ✅        |
| Add/Delete Patients  | ✅    | ❌        |
| View Diagnoses       | ✅    | ✅        |
| Add/Edit Diagnoses   | ✅    | ✅        |
| Delete Diagnoses     | ✅    | ❌        |
| View Doctors         | ✅    | ❌        |
| Add/Edit/Delete Doctors | ✅ | ❌        |

## API Endpoints
| Method | Endpoint               | Auth     | Description            |
|--------|------------------------|----------|------------------------|
| POST   | /api/auth/login        | None     | Login, returns JWT     |
| GET    | /api/dashboard         | Any      | Stats summary          |
| GET    | /api/doctors           | Admin    | List / search doctors  |
| POST   | /api/doctors           | Admin    | Add doctor             |
| PUT    | /api/doctors/:id       | Admin    | Update doctor          |
| DELETE | /api/doctors/:id       | Admin    | Delete doctor          |
| GET    | /api/patients          | Any      | List / search patients |
| GET    | /api/patients/:id      | Any      | Profile + doctor + diagnoses |
| POST   | /api/patients          | Admin    | Register patient       |
| PUT    | /api/patients/:id      | Any      | Update patient         |
| DELETE | /api/patients/:id      | Admin    | Delete patient + diagnoses |
| GET    | /api/diseases          | Any      | List / filter diagnoses|
| POST   | /api/diseases          | Any      | Add diagnosis          |
| PUT    | /api/diseases/:id      | Any      | Update diagnosis       |
| DELETE | /api/diseases/:id      | Admin    | Delete diagnosis       |
