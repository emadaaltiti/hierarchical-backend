# Hierarchical Data Management Backend System

A Node.js backend system for managing hierarchical organizational data with role-based permissions and efficient notification handling.

## Features

- **Hierarchical Data Structure**: Organization ↓ Departments ↓ Projects ↓ Tasks
- **Role-Based Access Control**: Admin, Manager, and Employee roles with appropriate permissions
- **JWT Authentication**: Secure token-based authentication
- **Scalable Data Seeding**: Configurable data generation with scale factor
- **Smart Notification Batching**: Grouped notifications for efficient updates
- **RESTful API**: Clean, well-structured endpoints with proper authorization

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Zod
- **Logging**: Morgan
- **Security**: CORS, Rate Limiting

## Prerequisites

- Node.js 18 or higher
- PostgreSQL database
- npm or yarn package manager

## Quick Start

### 1. Installation & Setup

```bash
# Clone the repository
git clone <repository-url>
cd hierarchical-backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

### 2. Database Configuration

Edit your `.env` file:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/hierarchical_db"
JWT_SECRET="your-super-secret-jwt-key"
PORT=3000
SEED_SCALE=1.0
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed the database with sample data
npm run seed
```

### 4. Running the Application

```bash
# Development mode with hot reload
npm run dev

# Production build and start
npm run build
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## Data Seeding & Scalability

The system includes a powerful data seeder that generates realistic hierarchical data:

### Seed Configuration

Set `SEED_SCALE` in your `.env` to control data volume:

- `SEED_SCALE=1.0`: Full scale (100 Departments, 50-80 Projects/Dept, 100-200 Tasks/Project)
- `SEED_SCALE=0.1`: 10% scale for testing
- `SEED_SCALE=0.5`: 50% scale for development

### Sample Users Created

The seeder automatically creates three test users:

| Role | Email | Password | Access |
|------|-------|----------|---------|
| Admin | `admin@company.com` | `admin123` | Full system access |
| Manager | `manager@company.com` | `manager123` | Department-level access |
| Employee | `employee@company.com` | `employee123` | Task-level access |

### Running the Seeder

```bash
# Seed with default scale (1.0)
npm run seed

# Seed with custom scale
SEED_SCALE=0.5 npm run seed
```

## API Documentation

### Authentication Endpoints

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "admin123"
}
```

Response:
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "admin@company.com",
    "role": "ADMIN"
  }
}
```

### Organization Endpoints

#### Create Organization (Admin only)
```http
POST /api/org
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "Tech Corp",
  "description": "Technology company"
}
```

#### List Organizations
```http
GET /api/org
Authorization: Bearer <jwt-token>
```

### Department Endpoints

#### Create Department (Admin, Manager)
```http
POST /api/departments
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "Engineering",
  "organizationId": 1
}
```

#### List Departments
```http
GET /api/departments
Authorization: Bearer <jwt-token>
```

### Project Endpoints

#### Create Project (Admin, Manager)
```http
POST /api/projects
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "API Development",
  "departmentId": 1
}
```

#### List Projects
```http
GET /api/projects
Authorization: Bearer <jwt-token>
```

### Task Endpoints

#### Create Task (Admin, Manager)
```http
POST /api/tasks
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "Implement authentication",
  "description": "Set up JWT authentication",
  "projectId": 1,
  "assigneeId": 3
}
```

#### Update Task (Admin, Manager, assigned Employee)
```http
PUT /api/tasks/1
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "status": "COMPLETED",
  "progress": 100
}
```

#### List Tasks by Project
```http
GET /api/tasks?projectId=1
Authorization: Bearer <jwt-token>
```

### Notification Endpoints

#### List Notifications (Admin, Manager)
```http
GET /api/notifications
Authorization: Bearer <jwt-token>
```

#### Mark Notification as Read
```http
PUT /api/notifications/1/read
Authorization: Bearer <jwt-token>
```

## Role-Based Permissions

### Admin
- Full CRUD access to all entities (Organizations, Departments, Projects, Tasks)
- Can assign Managers to Departments
- Can view all notifications

### Manager
- CRUD access to assigned Department and all child Projects/Tasks
- Can assign Employees to Tasks
- Can view notifications for their Department

### Employee
- Read access to assigned Tasks only
- Update access to assigned Tasks only
- Cannot view notifications

## Notification System

The system implements smart notification batching:

### Example Notification Output

Instead of individual task update notifications:
- "Task 'Design database schema' updated"
- "Task 'Create API endpoints' updated"
- "Task 'Write documentation' updated"

The system batches them into grouped notifications:
```json
{
  "id": 1,
  "type": "TASK_UPDATES",
  "message": "3 tasks updated in Project 'API Development'",
  "details": {
    "projectId": 1,
    "projectName": "API Development",
    "updatedTasks": 3,
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  "isRead": false,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

## Database Schema

### Core Entities
```
Organization
  ↆ
Department (belongs to Organization, has many Projects)
  ↆ
Project (belongs to Department, has many Tasks)
  ↆ
Task (belongs to Project, assigned to User)
```

### User Roles
- **Admin**: System-wide access
- **Manager**: Department-level access
- **Employee**: Task-level access

## Development Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build         # Build TypeScript to JavaScript
npm start            # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run seed            # Seed database with sample data
```

## Project Structure

```
src/
├── controllers/     # Route controllers
├── middleware/      # Auth, role permission middleware
├── prisma/        # Database schema and migrations
├── routes/        # API route definitions
├── services/       # Business logic
├── types/         # TypeScript type definitions
├── utils/         # Utilities and helpers
├── seed.ts         # Data seeder
└── index.ts          # Application entry point
```

## Testing the API

Use the provided sample users to test different access levels:

1. **Admin User**: Full access to all endpoints
2. **Manager User**: Department-scoped access
3. **Employee User**: Task-scoped access only

Example using curl:
```bash
# Login as admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@company.com","password":"admin123"}'

# Use the returned token for subsequent requests
curl -X GET http://localhost:3000/api/org \
  -H "Authorization: Bearer <your-jwt-token>"
```

## Support

For issues or questions:
1. Check the database connection and environment variables
2. Ensure all migrations are applied
3. Verify JWT secret is set and secure
4. Check server logs for detailed error messages

## License

This project is for demonstration purposes as part of a technical assessment.