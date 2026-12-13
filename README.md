# devX – Developer Productivity Workspace

**Track Issues. Capture Ideas. Resolve Better.**

devX is a MERN-stack developer productivity workspace designed to help developers organize their tasks, manage software issues, maintain development notes, and monitor project activity in one place.

## 1. Problem Statement

Developers often use different tools to track bugs, maintain technical notes, and monitor their daily development activities. Managing these separately can make workflows less organized.

devX brings issue tracking and developer note management together in a single workspace.

## 2. Features

### Dashboard
- Overview of issues and developer notes.
- Summary of project activity.
- Quick access to core modules.

### Issue Tracker
- Create, view, update, and delete issues.
- Search issues.
- Filter issues by status and priority.
- Manage issue details through the application.

### Developer Notes
- Create, edit, and delete notes.
- Organize notes by category.
- Search notes.
- Pin and unpin important notes.

### Global Search
- Search across issues and developer notes.
- Navigate directly to matching records.

### Notifications
- View recent issue and note activities.
- Display an empty state when no notifications are available.

### Profile
- Local developer profile information.
- No authentication required.

### Theme Settings
- Switch between light and dark themes.
- Save theme preferences using browser localStorage.
- Preserve the selected theme after refreshing the page.

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Programming | JavaScript |
| API Communication | REST APIs, Axios |
| Styling | CSS |
| Development Tools | VS Code, Code0, Git, GitHub |

## 4. Application Architecture

devX follows a client-server architecture.

```text
                  devX Application
                         |
             +-----------+-----------+
             |                       |
        React Frontend          Express Backend
             |                       |
        Vite Development       REST API Routes
             |                       |
        Axios API Client       Controllers
                                     |
                                  Services
                                     |
                                  Models
                                     |
                                  MongoDB
```

### Backend Structure

```text
server/
 ├── src/
 │   ├── models/
 │   ├── validators/
 │   ├── services/
 │   ├── controllers/
 │   ├── routes/
 │   └── server.js
 ├── test/
 ├── .env.example
 └── package.json
```

### Frontend Structure

```text
client/
 ├── src/
 │   ├── components/
 │   ├── App.jsx
 │   ├── App.css
 │   ├── index.css
 │   ├── api.js
 │   └── main.jsx
 └── package.json
```

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git
- VS Code

### Clone the Repository

```bash
git clone https://github.com/Nikhitha-Ai29/devx-developer-workspace.git

cd devx-developer-workspace
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:5173
```

Use your own MongoDB connection string. Never commit the actual `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs on:

`http://localhost:5173`

## 6. Testing and Verification

The application was tested through automated checks and manual workflow verification.

### Backend Testing

```bash
cd server
npm test
```

Result: **9 tests passed, 0 failed.**

### Frontend Production Build

```bash
npm --prefix client run build
```

Result: Successful production build.

### Frontend Lint

```bash
npm --prefix client run lint
```

Result: Completed without errors.

### Manual Testing

The following workflows were verified:

- Issue creation, editing, and deletion.
- Developer note creation and management.
- Note pinning and persistence after refresh.
- Global search.
- Notifications and profile controls.
- Light and dark theme switching.
- Theme preference persistence after refresh.

## 7. Application Screenshots

### Dashboard

![devX Dashboard](screenshots/dashboard.png)

### Issue Tracker

![devX Issue Tracker](screenshots/issue-tracker.png)

### Developer Notes

![devX Developer Notes](screenshots/developer-notes.png)

### Dark Theme

![devX Dark Theme](screenshots/dark-theme.png)

## 8. AI Development Experience – Code0

Code0 VS Code Extension was used during development to assist with understanding the project, planning implementation tasks, generating code, and verifying functionality.

### Code0 Development Activities

**Activity 1: Backend Foundation**

- Task: Establish the Express.js and MongoDB backend structure.
- How Code0 helped: Assisted with backend project organization and initial implementation.
- Independent verification: Reviewed the generated files and tested backend startup.

**Activity 2: Issue Tracker API**

- Task: Implement the Issue Tracker backend module.
- How Code0 helped: Assisted with creating models, validators, services, controllers, and routes.
- Independent verification: Ran backend tests and verified issue operations.

**Activity 3: Developer Notes API**

- Task: Implement the Developer Notes backend module.
- How Code0 helped: Assisted with implementing note-related backend components.
- Independent verification: Ran the backend test suite and verified that all 9 tests passed.

**Activity 4: React Frontend and API Integration**

- Task: Build the frontend and connect it to the backend.
- How Code0 helped: Assisted with React components, API integration, dashboard, issue management, and developer notes.
- Independent verification: Ran the production build and manually tested application workflows.

**Activity 5: Functional Header Controls**

- Task: Implement global search, notifications, profile, and theme settings.
- How Code0 helped: Assisted with connecting header controls to existing APIs and implementing theme persistence.
- Independent verification: Ran frontend build and lint checks, tested the controls, and verified theme persistence after browser refresh.

### Independent Validation

Code0 was used as a development assistant, while implementation results were independently checked through:

- Reviewing generated source files.
- Running automated tests.
- Running frontend build and lint commands.
- Manually testing application workflows.
- Checking data persistence and API integration.

## 9. Known Limitations

- Authentication and role-based access control are not implemented.
- The profile is a local workspace profile.
- Notifications depend on available application activity and existing API responses.
- The application currently runs locally and requires a configured MongoDB connection.

## 10. Future Improvements

- User authentication and authorization.
- Real-time notifications.
- Team collaboration and shared workspaces.
- Advanced analytics and activity reports.
- AI-powered developer assistance.

## 11. Repository

GitHub: https://github.com/Nikhitha-Ai29/devx-developer-workspace

---

**Developed as part of the Software Developer Intern practical assessment for Frigga Cloud Labs.**