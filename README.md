# ResolveDesk – Service Request & Complaint Management System

## 1. Project name and description
ResolveDesk is a MERN application that replaces emails, phone calls and spreadsheets with one place to raise, assign, track and resolve customer complaints. It has three roles: customer, employee and admin.

## 2. Features and functionality
**Customers** register, raise complaints, track status, comment, reopen or close resolved tickets and give feedback.

**Employees** see assigned tickets, update status, add comments and internal notes, and record resolutions.

**Admins** manage users and categories, assign tickets, set priority and view statistics.

**System:** role-based access, ticket history, in-app notifications, search, filtering and pagination.

Ticket lifecycle: open → assigned → in progress → resolved → closed (resolved tickets can be reopened; open or assigned tickets can be cancelled).

> Frontend status: login, registration, profile and dashboard. *(Update this to match the pages in your project. The other features above are available through the API.)*

## 3. Technologies used
| Area | Technology |
|---|---|
| Frontend | React, React Router, Tailwind CSS, Vite |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT in an httpOnly cookie, bcrypt |
| Validation and security | express-validator, helmet, express-rate-limit |
| Testing | Node test runner, Postman |

## 4. Application architecture
    React client → Express routes → middleware → controllers → services → Mongoose models → MongoDB

    client/src/  api, context, components, pages
    server/src/  config, models, routes, middleware, validators, controllers, services, utils

Controllers handle requests and responses. Services hold business rules and ownership checks.

## 5. Setup and installation
Requirements: Node.js 22+, and MongoDB Atlas or a local replica set (needed for transactions).

    git clone <your-repository-url>
    cd <repository-folder>
    cd server && npm install
    cd ../client && npm install

Create `server/.env`:

    PORT=5000
    MONGO_URI=<your connection string>
    JWT_SECRET=<long random string>
    CLIENT_URL=http://localhost:5173
    ADMIN_NAME=Admin
    ADMIN_EMAIL=<admin email>
    ADMIN_PASSWORD=<at least 8 characters>

Create `client/.env`:

    VITE_API_URL=/api

`client/vite.config.js` must proxy `/api` to `http://localhost:5000`.

## 6. Running the application
    # Terminal 1
    cd server
    npm run seed:admin   # first time only
    npm run dev

    # Terminal 2
    cd client
    npm run dev

Open http://localhost:5173. Customers register on the site. The admin creates employee accounts through `POST /api/users`.

Tests: run `npm test` in `server`. `npm run test:e2e` checks the full workflow against a running server and creates data, so use a test database.

## 7. Screenshots / demonstration
*Add your own images to a `screenshots/` folder.*

![Login](./client/public/login.png)
![Dashboard](./client/public/Dashboard.png)
![Complaints Page](./client/public/Complaints.png)
![User Management Page](./client/public/User_Management.png)

## 8. AI development experience

**Claude** (Anthropic): Used Claude as an AI development assistant to plan the application architecture, generate initial backend and frontend code, understand implementation approaches, and troubleshoot development issues. Reviewed and tested the generated code, making corrections whenever required.

**Code0**: Used the Code0 VS Code extension during development to explore code structure, generate implementation suggestions, and assist with coding and debugging. Its suggestions helped speed up development, but I reviewed the generated code, checked its compatibility with the existing application, and made corrections where necessary.

## 9. Tasks Completed with Code0

| Task | What Code0 Suggested | What I Verified | Outcome |
|---|---|---|---|
| **1. Password Visibility Toggle** | Suggested implementing an eye icon in the password field to show and hide the entered password. | Verified that clicking the eye icon toggles password visibility correctly without clearing the entered value. | Improved login and registration form usability. |
| **2. Basic Application Workflow** | Assisted with implementing the basic application workflow, including navigation and interactions between the main pages. | Tested the navigation and verified that the basic workflow works as expected without breaking existing functionality. | Improved the application's basic user flow and usability. |



**Code0:** Used the Code0 VS Code extension for UI improvements and basic workflow implementation. Its one-to-one interaction mode provided relatively quick responses, while Agent mode took a little longer to process tasks and generate results compared to Claude Code.

## Future Enhancements

- **Password management:** Change password and email-based password reset.
- **Email invitations:** Let new employees set their own password through a secure link.
- **Email and real-time notifications:** Alert users about ticket updates without refreshing the page.
- **File attachments:** Upload supporting screenshots and documents using Cloudinary.
- **Deadlines and escalation:** Set due dates by priority and alert admins about overdue tickets.
- **Automatic assignment:** Assign new tickets based on category and employee workload.
- **Reports and analytics:** View charts for resolution time and employee performance, with CSV or PDF export.
- **Stronger security:** Add email verification, two-factor login for admins and a super admin role.
- **Knowledge base:** Publish solutions to common problems so customers can help themselves.