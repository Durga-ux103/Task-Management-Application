# Task Management Application

A full-stack task manager with user registration/login, JWT authentication, task CRUD, status/priority tracking, search/filtering, and responsive UI.

## Tech stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MySQL
- Authentication: bcrypt password hashing + JWT

## Requirements
Install Node.js and MySQL Server. Open this folder in VS Code.

## 1. Create the database
Open MySQL Workbench and run `backend/database.sql`.

## 2. Configure backend
Open a terminal:
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and update your MySQL username/password and JWT secret.
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=task_manager
JWT_SECRET=replace_this_with_a_long_random_secret
```
Start backend:
```bash
npm run dev
```
Backend runs at http://localhost:5000

## 3. Start frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## Features
- Register and log in
- Passwords are hashed before storage
- Protected task APIs; users can only access their own tasks
- Create, view, edit, complete, and delete tasks
- Search tasks and filter by status
- Priority and due-date fields
- Responsive layout for desktop and mobile

## API routes
| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/tasks` | Login required |
| POST | `/api/tasks` | Login required |
| PUT | `/api/tasks/:id` | Login required |
| DELETE | `/api/tasks/:id` | Login required |

## GitHub submission
Create a GitHub repository, then from the project root:
```bash
git init
git add .
git commit -m "Build task management application"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/task-management-application.git
git push -u origin main
```
Do not upload your `.env` file. It is ignored by `.gitignore`.
