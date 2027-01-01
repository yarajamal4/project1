# Quizzy - Smart Study Platform

A web application where students take quizzes, review mistakes, study flashcards and track their progress.

- **Live site:** https://yarajamal4.github.io/project1/
- **API:** https://project1-production-0f66f625.up.railway.app

## Technologies
React, React Router, Vite, Node.js, Express, MySQL, JWT, bcrypt

## Features
- Sign up and log in
- Role-based access control (admin-only create, update and delete API routes)
- CRUD API for subjects, quizzes and flashcards
- Server-side quiz grading with mistake review
- Dashboard and progress tracking

## Setup
1. `git clone https://github.com/yarajamal4/project1.git`
2. In MySQL, run `backend/database/schema.sql`, then `backend/database/seed.sql`.
3. Backend:
   ```bash
   cd backend
   cp .env.example .env   # fill in your values
   npm install
   npm run dev
   ```
4. Frontend (from the project root, in a second terminal):
   ```bash
   npm install
   npm run dev
   ```

The frontend calls the hosted API. To use your local backend, replace the Railway URL in `src` with `http://localhost:5000`.

## Screenshots
![Sign up](screenshots/register.png)
![Dashboard](screenshots/dashboard.png)
![Mistake review](screenshots/results-review.png)
![Results](screenshots/results.png)
![Progress](screenshots/progress.png)
