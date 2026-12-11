
Personal Productivity & Time-Intelligence Backend API

A RESTful backend API designed to help individuals manage daily tasks, track live or manual work sessions, and analyze how their planned schedules compare against their actual time spent.

Project Overview

• Project Name: Personal Productivity & Time-Intelligence Backend API
• Author: Elewa Emmanuel .E
• GitHub Username: eleski-dev
• Track: Backend
• Project Status: In Progress (Core Auth, Tasks & Activity Tracking COMPLETED)

Problem Statement

Many people struggle to estimate how long tasks actually take and often lose track of where their time goes during the day. Standard to-do list apps track whether a task is completed, while basic timers track raw hours without context. This project bridges that gap by combining task planning with live activity tracking and time-intelligence analytics—helping users spot time-estimation gaps, monitor category breakdowns, and improve daily productivity.

Project Objectives

1. Build a secure, user-isolated authentication system using JWT and password hashing so every user's tasks and time logs remain private.
2. Provide complete CRUD and filtering capabilities for task management alongside live start/stop timers and manual activity logging.
3. Implement data aggregation and time-intelligence endpoints to compare planned task durations against actual logged hours.

Features

• User Authentication & Authorization: Secure user registration, login, bcrypt password hashing, and JWT-protected routes.
• Task Management (CRUD): Create, retrieve, update, and delete personal tasks with priority levels, status tracking, planned start/end windows, and query filtering (status, priority, category, search).
• Activity & Time Tracking: Log completed activities manually or run live start/stop timers linked to specific tasks, with automatic duration calculation and single-active-timer enforcement.
• Data Validation & Error Handling: Mongoose schema validation, user ownership checks across all protected resources, and centralized JSON error responses.
• Time-Intelligence Analytics (Upcoming in Week 2): Daily and category time totals, distraction tracking, and planned-vs-actual duration comparisons.

Technologies and Tools

• Programming Language: JavaScript (Node.js)
• Runtime: Node.js
• Framework: Express.js (v5.3.0)
• Database & ODM: MongoDB & Mongoose (v9.13.2)
• Authentication & Security: JSON Web Tokens (jsonwebtoken) & bcryptjs
• Logging & Configuration: morgan & dotenv
• Version Control: Git and GitHub
• API Testing: Postman

Project Structure

Show Code
Download diagram SVG

Installation and Setup


1. Clone the repository

bash
git clone YOUR_REPOSITORY_URL
Use code with caution.

2. Navigate into the project

bash
cd "bootcamp project"
Use code with caution.

3. Install dependencies

bash
npm install
Use code with caution.

4. Configure environment variables

Create a .env file in the root directory and add the required environment variables listed in the table below.

5. Start the application

bash
npm run dev
Use code with caution.

Environment Variables

Create a .env file in the project root with the following variables (do not commit your actual secret values):

Variable	Description	Example
NODE_ENV
	Application environment mode	development
PORT
	Port number the Express server runs on	4000
MONGODB_URL
	MongoDB Atlas or local connection string	mongodb+srv://user:pass@cluster.mongodb.net/dbname
JWT_SECRET
	Secret key used to sign and verify JWT tokens	your_super_secret_jwt_key
JWT_EXPIRE
	Expiration duration for generated JWT tokens	7d


API Documentation

Authentication Note: All /api/tasks and /api/activities endpoints require a valid JWT passed in the request header:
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
	/api/tasks	Retrieve all tasks for the user (supports ?status=, ?priority=, ?category=, ?search=)	Yes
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
	/api/activities	Retrieve all logged activities (supports ?activityType=, ?category=, ?task=)	Yes
DELETE
	/api/activities/:id	Delete a specific activity log	Yes


Sample Request & Response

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
    "_id": "6759a1b2c3d4e5f678901234",
    "user": "6758f1a2b3c4d5e678905678",
    "title": "Complete API Documentation",
    "description": "Write README setup instructions and endpoint tables",
    "category": "Bootcamp",
    "status": "pending",
    "priority": "high",
    "plannedStart": "2026-12-11T09:00:00.000Z",
    "plannedEnd": "2026-12-11T10:30:00.000Z",
    "createdAt": "2026-12-11T08:45:00.000Z",
    "updatedAt": "2026-12-11T08:45:00.000Z"
  }
}
Use code with caution.

Deployment

• Live API URL: Pending deployment (Scheduled for Day 13)

Screenshots / API Examples

(Add Postman request/response screenshots here once final testing is complete)

Future Improvements

• Add MongoDB aggregation pipelines for daily activity summaries, category totals, and distraction analysis.
• Implement planned-vs-actual time comparison reports across completed and pending tasks.
• Add pagination, sorting, and date-range filtering for large activity histories.
• Integrate interactive Swagger/OpenAPI documentation.

Contributions

Contributions, issues, and feature requests are welcome. Feel free to fork the repository, create a feature branch (git checkout -b feature/your-feature), commit your changes, and open a pull request.

Author

Elewa Emmanuel .E
• GitHub: eleski-dev
• Project Repository: [Repository Link](https://github.com/GDG-Bootcamp-26/backend-eleski-dev-personalproductivitytimeintelligencebackendapi)

License

This project is open-source and available under the MIT License.