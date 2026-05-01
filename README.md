# Image Edit House

🚀 **Live Demo:** [https://image-edit-house.netlify.app/](https://image-edit-house.netlify.app/)

A full-stack web application for professional image editing services. It provides a platform for clients to submit image editing tasks, track their progress, and view portfolios of past work. The system features dedicated dashboards for both users and administrators.

## Features

- **Authentication System**: Secure user registration and login using JWT (JSON Web Tokens) and bcrypt.
- **User Dashboard**: A personalized space for clients to create new editing tasks, upload images, and monitor task status.
- **Admin Dashboard**: A comprehensive management interface for administrators to review submitted tasks, update their statuses, and manage user requests.
- **Interactive Galleries**: 
  - **Before/After Sliders**: Interactive components demonstrating the quality of edits.
  - **Work Showcase & Gallery Sliders**: Beautifully presented portfolios of previous projects.
- **Task Management**: Seamless file uploading and handling using Multer.
- **Communication**: Integrated WhatsApp contact button and standard contact forms.
- **Responsive Design**: Modern, responsive UI built with React.

---

## 📂 Repository Structure & Navigation

Click on the links below to navigate directly to the specific files and folders in this repository:

### ⚙️ Backend (Node.js & Express)
The backend is located in the [`./backend`](./backend) directory.

**Core Setup:**
- [`backend/server.js`](./backend/server.js) - The main entry point for the backend server.
- [`backend/database.js`](./backend/database.js) - MongoDB connection setup.
- [`backend/seed_root.js`](./backend/seed_root.js) - Script to seed the initial root admin user.

**API Routes:**
- [`backend/routes/auth.js`](./backend/routes/auth.js) - Handles user registration, login, profile updates, and admin management.
- [`backend/routes/tasks.js`](./backend/routes/tasks.js) - Handles creating tasks, uploading original images, and admins completing tasks with edited images.
- [`backend/routes/gallery.js`](./backend/routes/gallery.js) - Manages the dynamic gallery images (CRUD operations).
- [`backend/routes/work.js`](./backend/routes/work.js) - Manages work showcase portfolios.
- [`backend/routes/reviews.js`](./backend/routes/reviews.js) - Handles customer testimonials and reviews.

**Models (Mongoose):**
- [`backend/models`](./backend/models) - Contains all MongoDB schemas (`User`, `Task`, `GalleryItem`, `Otp`, etc.).

**Middleware & Utils:**
- [`backend/middleware/auth.js`](./backend/middleware/auth.js) - JWT verification middleware.
- [`backend/utils`](./backend/utils) - Contains helper functions like Email Services.

### 🎨 Frontend (React & Vite)
The frontend is located in the [`./frontend`](./frontend) directory.

**Core Setup:**
- [`frontend/src/main.jsx`](./frontend/src/main.jsx) - Main entry point rendering the React application.
- [`frontend/src/App.jsx`](./frontend/src/App.jsx) - Contains the application routing.
- [`frontend/src/api.js`](./frontend/src/api.js) - Axios configuration and API helper functions.
- [`frontend/vite.config.js`](./frontend/vite.config.js) - Vite bundler configuration.

**Key Pages:**
- [`frontend/src/pages/Home.jsx`](./frontend/src/pages/Home.jsx) - The main landing page.
- [`frontend/src/pages/UserDashboard.jsx`](./frontend/src/pages/UserDashboard.jsx) - Dashboard for regular users to submit tasks.
- [`frontend/src/pages/AdminDashboard.jsx`](./frontend/src/pages/AdminDashboard.jsx) - Dashboard for admins to manage all tasks.

**UI Components:**
- [`frontend/src/components`](./frontend/src/components) - Reusable components (`Navbar.jsx`, `BeforeAfterSlider.jsx`, `GallerySlider.jsx`, etc.).

---

## 🛠 Tech Stack

### Frontend
- **React 19**: Modern UI library for building component-driven interfaces.
- **Vite**: Blazing fast frontend build tool.
- **React Router DOM**: Client-side routing.
- **Axios**: Promise-based HTTP client for API requests.

### Backend
- **Node.js & Express.js**: Fast and minimal web framework for the server.
- **MongoDB & Mongoose**: NoSQL database and object modeling.
- **Multer**: Middleware for handling `multipart/form-data` (file uploads).
- **JSON Web Tokens (JWT)**: Secure authentication.
- **Nodemailer**: Email sending capabilities.
- **Bcrypt**: Password hashing.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher recommended)
- MongoDB (Local instance or MongoDB Atlas URL)

### Environment Setup

**1. Backend** ([`backend/.env`](./backend/.env.example))
Navigate to the `backend` directory and create a `.env` file based on `.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:5173
```

**2. Frontend** ([`frontend/.env`](./frontend/.env.example))
Navigate to the `frontend` directory and create a `.env` file based on `.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000
```

### Installation & Running Locally

**Backend:**
```bash
cd backend
npm install
npm start
```
The server will run on `http://localhost:5000`.

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
The client will run on `http://localhost:5173`.

---

## 🌐 Deployment

This project includes a [`render.yaml`](./render.yaml) file, making it ready for automated deployment on [Render](https://render.com/).

1. Connect your GitHub repository to Render.
2. Render will automatically detect the `render.yaml` blueprint.
3. Add your sensitive environment variables (`MONGO_URI`, `JWT_SECRET`) in the Render Dashboard.
4. Render will build and deploy both the static frontend site and the Node.js backend web service automatically.

## License
ISC License
