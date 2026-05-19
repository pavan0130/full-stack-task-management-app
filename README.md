# TaskFlow - Task Management Application

A full-stack task management application built with vanilla JavaScript, Express.js, and PostgreSQL.

## Features

- 🔐 **User Authentication** - Register and login with JWT-based auth
- ✅ **Task CRUD** - Create, read, update, and delete tasks
- 📊 **Task Status** - Mark tasks as pending or completed
- 🎯 **Priority Levels** - Low, Medium, High priority badges
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🔍 **Filtering** - Filter tasks by status and priority
- ✨ **Clean UI** - Modern, intuitive interface

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | HTML, CSS, Vanilla JavaScript                   |
| Backend  | Node.js, Express.js                             |
| Database | PostgreSQL (raw SQL via `pg` package)           |
| Auth     | bcrypt (password hashing), JWT (token auth)     |

## Project Structure

```
project/
├── public/                  # Frontend (static files)
│   ├── index.html           # Login / Register page
│   ├── dashboard.html       # Main dashboard
│   ├── style.css            # All styles
│   └── script.js            # All frontend logic
├── routes/                  # API route handlers
│   ├── auth.js              # POST /api/register, POST /api/login
│   └── tasks.js             # GET/POST/PUT/DELETE /api/tasks
├── middleware/               # Express middleware
│   └── authMiddleware.js    # JWT verification middleware
├── db.js                    # PostgreSQL connection (pg Pool)
├── server.js                # Express server entry point
├── schema.sql               # Database schema (users + tasks tables)
├── package.json
├── .env.example             # Environment variables template
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)

### 1. Clone & Install

```bash
# Install dependencies
npm install
```

### 2. Set Up Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL=postgresql://user:password@localhost:5432/dbname
# JWT_SECRET=your_super_secret_key
```

### 3. Create the Database

```bash
# Connect to PostgreSQL and create the database
psql -U postgres -c "CREATE DATABASE app_db;"

# Run the schema to create tables
psql -U postgres -d app_db -f schema.sql
```

### 4. Start the Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

The server starts at **http://localhost:3000**.

## API Endpoints

### Authentication

| Method | Endpoint       | Description          | Auth Required |
| ------ | -------------- | -------------------- | ------------- |
| POST   | `/api/register` | Create new account   | No            |
| POST   | `/api/login`    | Login to account     | No            |

**POST /api/register**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**POST /api/login**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

Both return:
```json
{
  "message": "Login successful!",
  "user": { "id": 1, "username": "johndoe", "email": "john@example.com", "created_at": "..." },
  "token": "eyJhbGciOi..."
}
```

### Tasks (all require `Authorization: Bearer <token>` header)

| Method | Endpoint          | Description          |
| ------ | ----------------- | -------------------- |
| GET    | `/api/tasks`       | Get all user tasks   |
| POST   | `/api/tasks`       | Create a task        |
| PUT    | `/api/tasks/:id`   | Update a task        |
| DELETE | `/api/tasks/:id`   | Delete a task        |

**Query Parameters for GET /api/tasks:**
- `status` - Filter by `pending` or `completed`
- `priority` - Filter by `Low`, `Medium`, or `High`

**POST /api/tasks**
```json
{
  "title": "Finish project",
  "description": "Complete the final report",
  "priority": "High"
}
```

**PUT /api/tasks/:id**
```json
{
  "title": "Updated title",
  "status": "completed",
  "priority": "Low"
}
```

## Database Schema

### Users Table
| Column        | Type         | Description              |
| ------------- | ------------ | ------------------------ |
| id            | SERIAL       | Primary key              |
| username      | VARCHAR(50)  | Unique username          |
| email         | VARCHAR(255) | Unique email             |
| password_hash | VARCHAR(255) | bcrypt hashed password   |
| created_at    | TIMESTAMP    | Account creation date    |

### Tasks Table
| Column      | Type         | Description                     |
| ----------- | ------------ | ------------------------------- |
| id          | SERIAL       | Primary key                     |
| user_id     | INTEGER      | Foreign key → users(id)         |
| title       | VARCHAR(255) | Task title                      |
| description | TEXT         | Optional description            |
| status      | VARCHAR(20)  | 'pending' or 'completed'        |
| priority    | VARCHAR(10)  | 'Low', 'Medium', or 'High'      |
| created_at  | TIMESTAMP    | Task creation date              |

## Deployment

### Render / Railway

1. Push the code to GitHub
2. Create a new Web Service pointing to your repo
3. Set the **Build Command**: `npm install`
4. Set the **Start Command**: `npm start`
5. Add environment variables (`DATABASE_URL`, `JWT_SECRET`, `PORT`)
6. Deploy!

### Environment Variables for Deployment

```
DATABASE_URL=postgresql://...
JWT_SECRET=your_production_secret
PORT=3000
NODE_ENV=production
```

## License

MIT - Free to use for personal and commercial projects.
