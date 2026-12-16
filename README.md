# Chat App

## What does this project do?

A full-stack chat app where users can sign up, connect with other users, and exchange messages and images in real time.

## Tech stack

- **Frontend:** React 19, Vite, React Router, Redux Toolkit, Axios, Tailwind CSS, Socket.IO Client
- **Backend:** Node.js, Express 5, Socket.IO
- **Database:** MongoDB with Mongoose
- **Services and libraries:** Cloudinary for image uploads, Brevo for email, JWT for authentication, bcrypt for OTP hashing, Multer for image uploads
- **Real-time communication:** Socket.IO

## Key features

- Real-time messaging and online/offline presence
- Text and image sharing
- Secure OTP-based signup and login
- JWT authentication using HTTP-only cookies
- User search and contact requests
- Accept/reject connection requests
- Unread message indicators
- Profile photo updates and account deletion
- Cloudinary image storage
- Brevo email delivery
- bcrypt-secured OTP storage

## Screenshots

### Chat

![Chat app interface](./screenshots/chat-screen.png)

### Sign in

![Sign-in screen](./screenshots/sign-in.png)

### Sign up

![Sign-up screen](./screenshots/sign-up.png)

### Email verification

![Email verification screen](./screenshots/email-verification.png)

### Database schema

![Chat app database schema](./screenshots/database-schema.png)

## Clone and run locally

### Prerequisites

- Node.js and npm
- A MongoDB database (local or MongoDB Atlas)
- Cloudinary credentials for profile and message image uploads
- Brevo API credentials and a verified sender for OTP emails

### 1. Clone the repository and install dependencies

```powershell
git clone https://github.com/abhishek-b001/chatapp_v2.git
cd chatapp_v2
npm install
npm install --prefix frontend
```

### 2. Configure environment variables

Create a `.env` file in the project root (next to `package.json`) and provide:

```dotenv
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

BREVO_API_KEY=your_brevo_api_key
SENDER_NAME=Your App Name
SENDER_EMAIL=your_verified_sender_email

FRONTEND_SERVER=http://localhost:5173
BACKEND_SERVER=http://localhost:5000
```

Create `frontend/.env` with the backend URL:

```dotenv
VITE_SERVER=http://localhost:5000
```

Keep real credentials private; do not commit either `.env` file.

### 3. Start the app

Open two terminals from the project root.

In the first terminal, start the backend:

```powershell
npm run dev
```

In the second terminal, start the frontend:

```powershell
npm run dev --prefix frontend
```

Open the local URL printed by Vite (typically `http://localhost:5173`). Make sure MongoDB is reachable and the Cloudinary and Brevo credentials are configured for the related features to work.
