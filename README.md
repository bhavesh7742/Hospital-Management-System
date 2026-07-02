# Quiz Platform With Leaderboard

## Project Metadata
| Field | Detail |
| :--- | :--- |
| **Intern Name** | Bhavesh Kumar |
| **Intern ID** | CITS5188 |
| **Project Name** | Quiz Platform With Leaderboard |
| **Target Company** | CodTech IT Solutions |
| **Domain** | Full Stack Web Development (MERN) |

---

## Overview
**Quiz Platform With Leaderboard** is a full-stack web application developed using the MERN stack (MongoDB, Express.js, React, Node.js). The application enables users to practice quizzes on various topics, receive instant score feedback, and view their ranks on a dynamic real-time leaderboard.

---

## Key Features
* **Authentication**: Secure user registration and login using JWT.
* **Interactive Quiz Module**: Quizzes with timers, scoring, and instant result analysis.
* **Live Leaderboard**: Real-time ranking of top scorers to promote healthy competition.
* **Admin Dashboard**: Panel for adding, updating, and removing quizzes/questions.
* **Responsive Design**: Clean and mobile-friendly UI.

---

## Tech Stack
* **Frontend**: React.js, Tailwind CSS / Vanilla CSS, Axios
* **Backend**: Node.js, Express.js, JWT Authentication
* **Database**: MongoDB (Mongoose ODM)

---

## Folder Structure
```text
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route logic (Auth, Quiz, Leaderboard)
│   ├── models/          # MongoDB Schemas (User, Quiz, Leaderboard)
│   ├── routes/          # API routes
│   └── server.js        # Express application entrypoint
└── frontend/
    ├── src/
    │   ├── components/  # Reusable UI components
    │   ├── context/     # Global state (Auth, Theme)
    │   ├── pages/       # Quiz page, Leaderboard page, Auth pages
    │   └── App.jsx      # React router configuration
```

---

## Key API Endpoints
* **Auth**:
  * `POST /api/auth/register` - Register user
  * `POST /api/auth/login` - Login user
* **Quizzes**:
  * `GET /api/quizzes` - List all quizzes
  * `GET /api/quizzes/:id` - Fetch details for a specific quiz
  * `POST /api/quizzes/submit` - Submit quiz answers and calculate score
* **Leaderboard**:
  * `GET /api/leaderboard` - Fetch top ranked users

---

## Installation & Setup

### Prerequisites
* Node.js & npm
* MongoDB (Local or Atlas)

### Step 1: Environment Configuration
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

### Step 2: Install Dependencies
Run the installation command from the root directory:
```bash
npm run install-all
```

### Step 3: Run the Application
Start both the backend and frontend development servers concurrently:
```bash
npm run dev
```
* **Frontend**: http://localhost:5173
* **Backend**: http://localhost:5000
