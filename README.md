# 🎬 Video Sensitivity Analysis Platform

A full-stack web application that allows users to upload videos and generates a sensitivity score to classify content as SAFE or FLAGGED.

---
## 📌 Features
- User Registration & Login (JWT Authentication)
- Role-based access (Editor/Admin)
- Video upload using Multer
- Sensitivity score generation
- Real-time processing updates
- Video streaming
- MongoDB database integration
---
## 🛠️ Tech Stack

### Frontend
- React (Vite)
- Axios
- Socket.io Client
- CSS

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- Multer
- JWT
- Socket.io
---
## 📂 Project Structure
video-app/
├── backend/
│ ├── src/
│ │ ├── models/
│ │ ├── routes/
│ │ └── server.js
│ ├── uploads/
│ └── package.json
│
├── frontend/
│ ├── src/
│ ├── index.html
│ └── package.json

---

## 🎯 Sensitivity Score Logic

The sensitivity score is simulated using a random value between 0 and 100.

- Score < 70 → SAFE
- Score ≥ 70 → FLAGGED
This approach is acceptable for academic and prototype-level implementation.
---
##🛢️ Database

- MongoDB is used to store users and video metadata.
- Mongoose is used for schema definition and database interaction.
  
##🔐 Authentication & Authorization

- JWT is used for secure authentication.
- Only authenticated users can upload and view videos.
---

## 🚀 How to Run

### Backend
```bash
cd backend
npm install
npm start

cd frontend
npm install
npm run dev





