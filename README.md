# Event Ticket Booking System

A full-stack web application for browsing events, searching and filtering events, booking tickets, and managing bookings. Administrators can create, update, and delete events and add available seats.

## Technology Stack

**Backend**
- Node.js and Express.js
- SQLite with better-sqlite3
- JWT authentication
- bcryptjs for password hashing
- Jest and Supertest for testing

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- React Router

## Features

### Authentication
- User registration and login
- Password hashing
- JWT-based authentication
- Role-based admin authorization

### Event Management
- View upcoming events
- Search and filter by event name, venue, category, date, and price
- Admin event creation, updates, and deletion
- Admin can add seats to existing events

### Ticket Booking
- Book multiple tickets
- Validate ticket availability
- Prevent bookings for past events
- View personal booking history
- Cancel bookings subject to booking rules
- Automatically restore seats after cancellation

## Project Structure

```text
event-ticket-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── prompts/
├── screenshots/
└── README.md
```

## Prerequisites

- Node.js
- npm
- Git

## Local Setup and Execution

### 1. Clone the repository

```bash
git clone https://github.com/javatejas/event-ticket-booking-system.git
cd event-ticket-booking-system/Projects/event-ticket-booking-system
```

Use the actual repository root after cloning if its folder structure differs.

### 2. Start the backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory using `.env.example` as a reference.

Configure:

```env
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1h
PORT=5000
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL printed by Vite, usually `http://localhost:5173`.

## Running Tests

From the backend directory:

```bash
npm test
```

Test results are available in `backend/test-report.txt`.

## Screenshots

Application screenshots are available in the `screenshots/` directory.

## My AI Usage

I used ChatGPT as a supporting learning and problem-solving tool during development.

I used it to understand unfamiliar Node.js and Express concepts, troubleshoot errors, understand test failures, explore edge cases, and clarify Git commands and documentation.

I reviewed AI suggestions, integrated changes into the project, and tested the application through automated tests and manual verification. I take responsibility for understanding and explaining the implementation.

This assessment helped me improve my understanding of REST API development, authentication, database operations, React, and test-driven development.

## Author

Tejas Purekar