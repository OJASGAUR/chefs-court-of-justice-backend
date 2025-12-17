# 🏛️ Chef's Court of Justice - Backend API

A comprehensive RESTful API backend for a digital court system that manages cases, jury voting, and role-based access control. Built with Node.js, Express.js, and MongoDB.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Role-Based Access Control](#role-based-access-control)
- [Usage Examples](#usage-examples)
- [Database Models](#database-models)
- [Error Handling](#error-handling)
- [Running the Server](#running-the-server)
- [Testing](#testing)
- [License](#license)

## ✨ Features

- 🔐 **JWT-based Authentication** - Secure user authentication and authorization
- 👥 **Role-Based Access Control** - Four distinct roles: Judge, Juror, Defendant, Plaintiff
- 📝 **Case Management** - Submit, approve, reject, edit, and delete cases
- 🗳️ **Jury Voting System** - Jurors can vote on approved cases (guilty/not guilty)
- 📊 **Results Calculation** - Automatic vote counting and verdict determination
- 🛡️ **Input Validation** - Comprehensive validation for all endpoints
- ⚡ **Error Handling** - Centralized error handling with custom error classes
- 🔒 **Security** - Password hashing with bcrypt, secure JWT tokens

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Environment Variables**: dotenv
- **CORS**: Enabled for cross-origin requests
- **Development**: nodemon for auto-restart

## 📁 Project Structure

```
src/
├── app.js                 # Main application entry point
├── config/
│   └── db.js             # MongoDB connection configuration
├── models/
│   ├── User.js           # User schema (judge, juror, defendant, plaintiff)
│   ├── Case.js           # Case schema
│   └── Vote.js           # Vote schema
├── controllers/
│   ├── authController.js # Authentication logic (register, login)
│   ├── caseController.js # Case management logic
│   └── juryController.js # Voting and results logic
├── routes/
│   ├── authRoutes.js     # Authentication routes
│   ├── caseRoutes.js     # Case management routes
│   └── juryRoutes.js     # Jury voting routes
├── middlewares/
│   ├── authMiddleware.js # JWT authentication middleware
│   └── roleMiddleware.js # Role-based access control middleware
└── utils/
    └── errorHandler.js   # Centralized error handling
```

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "Chefs Court of Justice-backend"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables** (see [Environment Variables](#environment-variables))

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔧 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chefs-court?retryWrites=true&w=majority

# JWT Secret Key (generate a strong random string)
JWT_SECRET=your-super-secret-jwt-key-here-minimum-32-characters
```

### Setting up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or sign in
3. Create a new cluster (Free tier: M0)
4. Create a database user (username and password)
5. Whitelist your IP address (or use `0.0.0.0/0` for development)
6. Get your connection string and replace `<password>` with your database password
7. Add the connection string to your `.env` file as `MONGO_URI`

### Generating JWT Secret

You can generate a secure JWT secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/signup` | Register a new user | Public |
| POST | `/api/auth/login` | Login user | Public |

### Case Management Routes (`/api/cases`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/cases` | Submit a new case | Defendant, Plaintiff |
| GET | `/api/cases` | Get all cases (role-filtered) | All Authenticated |
| PATCH | `/api/cases/:id/approve` | Approve a case | Judge |
| PATCH | `/api/cases/:id/reject` | Reject a case | Judge |
| PUT | `/api/cases/:id` | Edit a case | Judge |
| DELETE | `/api/cases/:id` | Delete a case | Judge |

### Jury Voting Routes (`/api/jury`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/jury/vote` | Submit a vote on a case | Juror |
| GET | `/api/jury/results/:caseId` | Get voting results for a case | Judge, Juror |

## 🔐 Role-Based Access Control

The system supports four distinct roles:

### 👨‍⚖️ Judge
- Can approve/reject cases
- Can edit and delete cases
- Can view all cases
- Can view voting results

### 👥 Juror
- Can vote on approved cases (one vote per case)
- Can view approved cases only
- Can view voting results

### ⚖️ Defendant
- Can submit cases with `roleType: "defendant"`
- Can view only their own defendant cases

### ⚖️ Plaintiff
- Can submit cases with `roleType: "plaintiff"`
- Can view only their own plaintiff cases

## 💡 Usage Examples

### 1. Register a User

```bash
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "judge"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "judge"
    }
  }
}
```

### 2. Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userId": "507f1f77bcf86cd799439011",
    "role": "judge"
  }
}
```

### 3. Submit a Case (Defendant/Plaintiff)

```bash
POST /api/cases
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Case Title",
  "argumentText": "My argument here...",
  "evidenceFile": "evidence.pdf",
  "roleType": "defendant"
}
```

### 4. Approve a Case (Judge)

```bash
PATCH /api/cases/:id/approve
Authorization: Bearer <judge-token>
```

### 5. Submit a Vote (Juror)

```bash
POST /api/jury/vote
Authorization: Bearer <juror-token>
Content-Type: application/json

{
  "caseId": "507f1f77bcf86cd799439011",
  "vote": "guilty"
}
```

### 6. Get Voting Results

```bash
GET /api/jury/results/:caseId
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Case results retrieved successfully",
  "data": {
    "caseId": "507f1f77bcf86cd799439011",
    "caseTitle": "Case Title",
    "totalVotes": 15,
    "guiltyVotes": 8,
    "notGuiltyVotes": 7,
    "guiltyPercentage": 53.33,
    "notGuiltyPercentage": 46.67,
    "verdict": "guilty",
    "votes": [...]
  }
}
```

## 🗄️ Database Models

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['judge', 'juror', 'defendant', 'plaintiff']),
  timestamps: true
}
```

### Case Model
```javascript
{
  title: String (required),
  argumentText: String (required),
  evidenceFile: String (optional),
  submittedBy: ObjectId (ref: User),
  roleType: String (enum: ['defendant', 'plaintiff']),
  status: String (enum: ['pending', 'approved', 'rejected'], default: 'pending'),
  timestamps: true
}
```

### Vote Model
```javascript
{
  caseId: ObjectId (ref: Case),
  jurorId: ObjectId (ref: User),
  vote: String (enum: ['guilty', 'not_guilty']),
  timestamps: true,
  unique: [caseId, jurorId] // One vote per juror per case
}
```

## ⚠️ Error Handling

The API uses centralized error handling with custom error classes:

- **ValidationError** (400) - Invalid input data
- **UnauthorizedError** (401) - Authentication required or invalid token
- **ForbiddenError** (403) - Insufficient permissions
- **NotFoundError** (404) - Resource not found
- **AppError** (500) - Server errors

All errors follow a consistent format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

## 🏃 Running the Server

### Development Mode
```bash
npm run dev
```
This uses `nodemon` to automatically restart the server on file changes.

### Production Mode
```bash
node src/app.js
```

The server will start on `http://localhost:5000` (or the port specified in `.env`).

## 🧪 Testing

### Manual Testing Checklist

1. **Authentication**
   - ✅ Register users with all roles
   - ✅ Login and receive JWT token
   - ✅ Invalid credentials return error

2. **Case Management**
   - ✅ Defendant/Plaintiff can submit cases
   - ✅ Judge can approve/reject cases
   - ✅ Role-based case filtering works
   - ✅ Unauthorized access is blocked

3. **Jury Voting**
   - ✅ Jurors can vote on approved cases
   - ✅ Duplicate votes are prevented
   - ✅ Results calculation is accurate
   - ✅ Supports 10-15+ jurors per case

4. **Error Handling**
   - ✅ Invalid inputs return proper errors
   - ✅ Missing authentication returns 401
   - ✅ Insufficient permissions return 403

### Testing with Postman/Thunder Client

1. Import the API endpoints
2. Create users for each role
3. Test authentication flow
4. Test case submission and management
5. Test voting system with multiple jurors

## 📝 Notes

- JWT tokens expire after 7 days
- Passwords must be at least 6 characters
- Each juror can vote only once per case
- Cases must be approved by a judge before jurors can vote
- Email addresses are normalized to lowercase
- All timestamps are automatically managed by Mongoose

## 📄 License

ISC

## 👤 Author

Chef's Court of Justice Development Team (One man Army OJAS GAUR)

---

**Built with ❤️ for digital justice**

