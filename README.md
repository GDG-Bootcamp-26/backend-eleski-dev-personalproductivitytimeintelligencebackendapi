Personal Productivity & Time-Intelligence Backend API

A RESTful personal productivity and time-intelligence backend built with Node.js, Express, and MongoDB. It supports JWT authentication, task CRUD operations with filtering, live start/stop activity timers, and automated duration and time-intelligence analytics.

Project Overview

• Project Name: Personal Productivity & Time-Intelligence Backend API
• Author: Elewa Emmanuel .E
• GitHub Username: eleski-dev
• Track: Backend
• Project Status: Completed (Auth, Tasks, Live Activity Tracking, Time-Intelligence Analytics & Security Hardening)

Problem Statement

Many people struggle to estimate how long tasks actually take and often lose track of where their time goes during the day. Standard to-do list apps track whether a task is completed, while basic timers track raw hours without context. This project bridges that gap by combining task planning with live activity tracking and time-intelligence analytics—helping users spot time-estimation gaps, monitor category breakdowns, and improve daily productivity.

Project Objectives

1. Build a secure, user-isolated authentication system using JWT and password hashing so every user's tasks and time logs remain private.
2. Provide complete CRUD, pagination, sorting, and filtering capabilities for task management alongside live start/stop timers and manual activity logging.
3. Implement MongoDB aggregation and time-intelligence endpoints to compare planned task durations against actual logged hours.

Features

• User Authentication & Authorization: Secure user registration, login, bcrypt password hashing, and JWT-protected private routes.
• Task Management (CRUD): Create, retrieve, update, and delete personal tasks with priority levels, status tracking, planned start/end windows, query filtering (status, priority, category, search), sorting, and pagination.
• Activity & Time Tracking: Log completed activities manually or run live start/stop timers linked to specific tasks, with automatic duration calculation and single-active-timer enforcement.
• Time-Intelligence Analytics: MongoDB aggregation pipelines for daily totals, category breakdowns, distraction vs. focused time tracking, and Planned vs. Actual task duration comparisons.
• Request Validation & Security Hardening: Custom request validation middleware, ObjectId checks, centralized JSON error handling, HTTP security headers (helmet), CORS, payload limits, and IP rate limiting (express-rate-limit).

Technologies and Tools

• Programming Language: JavaScript (Node.js)
• Runtime: Node.js
• Framework: Express.js
• Database & ODM: MongoDB & Mongoose
• Authentication & Security: JSON Web Tokens (jsonwebtoken), bcryptjs, helmet, cors, express-rate-limit
• Logging & Configuration: morgan & dotenv
• Version Control: Git and GitHub
• API Testing: Postman

Project Structure

bootcamp-project/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── activitycontroller.js
│   │   ├── analyticscontroller.js
│   │   ├── authcontroller.js
│   │   └── taskcontroller.js
│   ├── middleware/
│   │   ├── authmiddleware.js
│   │   ├── errorhandler.js
│   │   └── validaterequest.js
│   ├── models/
│   │   ├── activitylog.js
│   │   ├── task.js
│   │   └── user.js
│   └── routes/
│       ├── activityroutes.js
│       ├── analyticsroutes.js
│       ├── authroutes.js
│       └── taskroutes.js
├── .env
├── .gitignore
├── package.json
├── README.md
└── server.js

Installation and Setup


1. Clone the repository

bash
git clone https://github.com/GDG-Bootcamp-26/backend-eleski-dev-personalproductivitytimeintelligencebackendapi


2. Navigate into the project

bash
cd "bootcamp project"


3. Install dependencies

bash
npm install

4. Configure environment variables

Create a .env file in the root directory and add the required environment variables listed in the table below.

5. Start the application

bash
npm run dev


Environment Variables

Create a .env file in the project root with the following variables (do not commit your actual secret values):

Variable	Description	Example
NODE_ENV
	Application environment mode	development
PORT
	Port number the Express server runs on	5000
MONGODB_URL
	MongoDB Atlas or local connection string	mongodb+srv://user:pass@cluster.mongodb.net/dbname
JWT_SECRET
	Secret key used to sign and verify JWT tokens	your_super_secret_jwt_key
JWT_EXPIRE
	Expiration duration for generated JWT tokens	7d


API Documentation

Authentication Note: All /api/tasks, /api/activities, and /api/analytics endpoints require a valid JWT passed in the request header:
http
Authorization: Bearer <your_token>


Authentication Endpoints


Method	Endpoint	Description	Auth Required
POST
	/api/auth/register	Register a new user account and return a JWT	No
POST
	/api/auth/login	Authenticate user credentials and return a JWT	No
GET
	/api/auth/me	Retrieve the currently logged-in user's profile	Yes


Task Management Endpoints


Method	Endpoint	Description	Auth Required
POST
	/api/tasks	Create a new task	Yes
GET
	/api/tasks	Retrieve all tasks for the user (supports ?status=, ?priority=, ?category=, ?search=, ?sortBy=, ?order=, ?page=, ?limit=)	Yes
GET
	/api/tasks/:id	Retrieve a single task by ID	Yes
PUT
	/api/tasks/:id	Update an existing task	Yes
DELETE
	/api/tasks/:id	Delete a task	Yes


Activity Tracking Endpoints


Method	Endpoint	Description	Auth Required
POST
	/api/activities	Manually log a completed activity with startTime and endTime	Yes
POST
	/api/activities/start	Start a live activity timer (blocks duplicate active timers)	Yes
PUT
	/api/activities/stop	Stop the currently active timer and auto-calculate duration	Yes
GET
	/api/activities/active	Retrieve the currently running timer (if any)	Yes
GET
	/api/activities	Retrieve all logged activities (supports ?activityType=, ?category=, ?task=, ?sortBy=, ?order=, ?page=, ?limit=)	Yes
DELETE
	/api/activities/:id	Delete a specific activity log	Yes


Time-Intelligence Analytics Endpoints


Method	Endpoint	Description	Auth Required
GET
	/api/analytics/daily	Get daily tracked minutes, hours, and activity counts	Yes
GET
	/api/analytics/categories	Get total tracked time grouped by category	Yes
GET
	/api/analytics/distractions	Get focused minutes vs. distraction/break minutes and percentage	Yes
GET
	/api/analytics/planned-vs-actual	Compare planned task durations vs. actual tracked time (supports ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD)	Yes


Deployment

• Live API URL: Add your deployed Render / Railway URL here once deployed

Screenshots / API Examples


Create Task (POST /api/tasks)

Request Body:
json
{
  "title": "Complete API Documentation",
  "description": "Write README setup instructions and endpoint tables",
  "category": "Bootcamp",
  "priority": "high",
  "plannedStart": "2026-12-11T09:00:00Z",
  "plannedEnd": "2026-12-11T10:30:00Z"
}
Use code with caution.
Response (201 Created):
json
{
  "success": true,
  "data": {
    "_id": "6759a1b2c3d4e5f600112233",
    "title": "Complete API Documentation",
    "description": "Write README setup instructions and endpoint tables",
    "category": "Bootcamp",
    "status": "pending",
    "priority": "high",
    "plannedStart": "2026-12-11T09:00:00.000Z",
    "plannedEnd": "2026-12-11T10:30:00.000Z",
    "createdAt": "2026-12-11T08:55:00.000Z"
  }
}


Planned vs. Actual Analytics (GET /api/analytics/planned-vs-actual)

Response (200 OK):
json
{
  "success": true,
  "summary": {
    "totalTasks": 4,
    "completedTasks": 3,
    "incompleteTasks": 1,
    "completionRatePercentage": 75,
    "totalPlannedMinutes": 240,
    "totalTaskActualMinutes": 215,
    "unplannedActivityMinutes": 45,
    "unplannedSessionCount": 1,
    "grandTotalActualMinutes": 260,
    "overallVarianceMinutes": -25
  },
  "tasks": [
    {
      "taskId": "6759a1b2c3d4e5f600112233",
      "title": "Complete API Documentation",
      "category": "Bootcamp",
      "status": "completed",
      "plannedMinutes": 90,
      "actualMinutes": 75,
      "varianceMinutes": -15,
      "sessionCount": 1
    }
  ]
}


Future Improvements

• Add Swagger / OpenAPI interactive documentation (/api/docs).
• Add automated unit and integration tests using Jest and Supertest.
• Implement weekly email/webhook productivity digests and streak tracking.

Contributions

Contributions, issues, and feature requests are welcome! Feel free to fork this repository, create a feature branch (git checkout -b feature/amazing-feature), commit your changes, and open a Pull Request.

Author

Elewa Emmanuel .E
• GitHub: @eleski-dev
• Project Repository: (https://github.com/GDG-Bootcamp-26/backend-eleski-dev-personalproductivitytimeintelligencebackendapi)

License

This project is licensed under the MIT License.