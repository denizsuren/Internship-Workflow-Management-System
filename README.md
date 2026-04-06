# Internship Workflow Management System (IWMS)

A prototype of the Internship Workflow Management System (IWMS) developed for the Hacettepe University Computer Engineering Department.
This system aims to digitalize and manage the internship workflow by supporting authentication, internship report management, semester management, and supervisor verification processes.

# Current Scope
The current prototype includes the following modules:
- Authentication / Login
- Internship Report Management
- Internship Semester Management
- Supervisor Request / Token / OTP Verification
# Tech Stack
Frontend
- React
- Vite
- Axios
- React Router
Backend
- Spring Boot
- Spring Data JPA
- Spring Security
- JWT Authentication
Database
- PostgreSQL
Containerization
- Docker / Docker Compose
# Project Structure

eternia/

├── docker-compose.yml

├── docs/

├── iwmsBackend/

└── iwmsFrontend/
- iwmsBackend → Spring Boot backend
- iwmsFrontend → React frontend
- docker-compose.yml → PostgreSQL database container
- docs → project documents and deliverables
# Prerequisites
Before running the project, make sure the following are installed:
- Git
- Docker Desktop
- Java 23
- Node.js
- npm

You can check them with:
```
git --version
docker --version
java --version
node --version
npm --version
```


# How to Run the Project
After cloning the repository or pulling the latest changes, follow these steps carefully.

### 1. Go to the project root
cd eternia

### 2. Start the database
Make sure Docker Desktop is open.

Then run:

`docker-compose up -d`

To verify that the database container is running:

`docker ps`

### 3. Start the backend

Open a new terminal and run:

```
cd eternia/iwmsBackend
./mvnw spring-boot:run
```


The backend should run on:
http://localhost:8080
### 4. Start the frontend
Open another new terminal and run:
```
cd eternia/iwmsFrontend
npm install
npm run dev
```

The frontend should run on:
http://localhost:5173

Open that address in your browser.

# Demo User Accounts
Student
- Email: student@iwms.local
- Password: 1234
Coordinator
- Email: coordinator@iwms.local
- Password: 1234
Admin
- Email: admin@iwms.local
- Password: 1234
# Authentication
The project currently uses JWT-based authentication.
Authentication flow:
1. User logs in with email and password
2. Backend validates credentials
3. Backend returns a JWT token
4. Frontend stores the token
5. Token is sent with protected requests using the Authorization: Bearer ... header
6. Backend enforces authentication and role-based authorization
This means:
    - unauthenticated users cannot access protected pages
    - users can only access pages allowed for their role
    - backend also enforces authorization rules
# Available Pages by Role
Public
- Home
- Login

Student
- Internship Reports
- Supervisor Requests

Coordinator / Admin
- Semesters
- Supervisor Requests
# Main Features
1. Authentication
    - Login with seeded users
    - JWT-based authentication
    - Protected routes
    - Role-based page access
2. Internship Report Management
    - Create report draft
    - Update report draft
    - Delete report draft
    - Submit report
    - Attendance and duration validation
    - Status tracking
3. Internship Semester Management
    - Create semester
    - Update semester
    - Deactivate semester
    - Delete semester
    - Overlap validation
4. Supervisor Request / Verification
    - Create supervisor request
    - Corporate email validation
    - Approve / reject request
    - Generate access token and OTP
    - Verify access with token and OTP
# Database Access
The database runs inside Docker.

To connect to PostgreSQL manually:
```
docker exec -it iwms-postgres psql -U iwms_user -d iwms
```
Useful PostgreSQL commands:
```
List tables
\dt
Show users
SELECT * FROM users;
Show internship reports
SELECT * FROM internship_reports;
Show internship semesters
SELECT * FROM internship_semesters;
Show supervisor requests
SELECT * FROM supervisor_requests;
Exit PostgreSQL shell
\q
```

# Resetting the Database
If the database becomes messy or you want a clean start:
```
cd eternia
docker-compose down -v
docker-compose up -d
Then restart the backend:
cd iwmsBackend
./mvnw spring-boot:run
```

This removes old database data and recreates it from scratch.
# How to Stop the Project
Stop frontend
In the frontend terminal: press Ctrl + C

Stop backend
In the backend terminal: press Ctrl + C

Stop database
In the project root:
`docker-compose down`
# Development Notes
Always pull the latest changes first: `git pull`

If frontend dependencies changed:

```
cd iwmsFrontend
npm install
```


If backend dependencies changed: Maven wrapper will resolve them automatically when the backend starts:


If authentication or DB structure changed, resetting the Docker database may help:

```
docker-compose down -v
docker-compose up -d
```

# Branching and Collaboration
Recommended workflow:
1. Pull the latest changes
2. Create or switch to your branch
3. Make your changes
4. Test locally
5. Commit your changes
6. Push your branch
7. Open a merge request

Example:
```
git pull
git checkout your-branch-name
git add .
git commit -m "Your commit message"
git push
```

# Team
Project team: eternia
Project: Internship Workflow Management System (IWMS)

