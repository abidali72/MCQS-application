# MCQS Application

A full-stack Multiple Choice Questions (MCQS) platform for exam preparation (MDCAT, ECAT, LATE) with course management, book store, and IELTS practice.

## Features

- **Quiz System** — Create, edit, and play MCQS quizzes with instant scoring
- **Exam Prep** — Dedicated sections for MDCAT, ECAT, and LATE exams
- **Course Management** — Create courses with lessons, enroll students, Stripe payments
- **Book Store** — Browse and purchase books with cart & checkout
- **IELTS Practice** — Practice modules for IELTS preparation
- **User Roles** — Admin, Teacher, and Student with role-based dashboards
- **Authentication** — Email/password login & Google OAuth integration
- **Teacher Tools** — Manage students, create tests, review results
- **Admin Panel** — Manage users, quizzes, courses, books, orders, announcements, feedback

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, TypeScript, Vite |
| Styling  | Tailwind CSS 4, Framer Motion |
| Backend  | Node.js, Express |
| Database | MySQL |
| Payments | Stripe |
| Auth     | JWT, @react-oauth/google |

## Getting Started

### Prerequisites

- Node.js 18+
- MySQL
- Stripe account (for payment features)

### Installation

```bash
# Clone the repo
git clone https://github.com/abidali72/MCQS-application.git
cd MCQS-application

# Install frontend dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..
```

### Configuration

Create a `.env` file in the `server/` directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=mcqs_db
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret
GOOGLE_CLIENT_ID=your_google_client_id
```

```bash
# Set up the database
cd server
node setup_database.js
cd ..
```

### Run the Application

```bash
# Starts both Vite frontend and Express backend concurrently
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

### Build for Production

```bash
npm run build
```
