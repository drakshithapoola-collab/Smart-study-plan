# Smart Study Planner (MERN)

A web app where students plan study sessions, get in-app reminder labels and track daily progress.

## Features
- Register, log in, log out (JWT, bcrypt password hashing)
- Add, view, edit, delete and complete study sessions; each user sees only their own
- Filters by date and status
- Reminders: **Upcoming** (before reminder time), **Due Now** (from reminder time for the session's duration), **Overdue** (after that, still pending), **Completed**
- Daily totals, completion percentage and CSS progress bar
- Responsive layout

## Technologies
React, Vite, React Router, Fetch API, CSS, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs, dotenv, cors

## Folder structure
```
client/src/{components,pages,context,services}, App.jsx, main.jsx, index.css
server/{config,controllers,middleware,models,routes}, server.js
```

## 1. Set up MongoDB Atlas
1. Sign up at mongodb.com/atlas and create a **free** cluster.
2. **Database Access** > Add New Database User. Choose a username and password (letters and numbers are easiest).
3. **Network Access** > Add IP Address > Add Current IP Address.
4. **Database** > Connect > Drivers. Copy the connection string.
5. Replace `<password>` with your password and add `/studyplanner` before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/studyplanner?retryWrites=true&w=majority`

## 2. Run on your computer (Windows PowerShell)
Install Node.js LTS from nodejs.org. Unzip the project and open the `smart-study-planner` folder in VS Code.

**Terminal 1: backend**
```powershell
cd server
npm.cmd install
Copy-Item .env.example .env
notepad .env
npm.cmd run dev
```
In `.env`, set `MONGODB_URI` (from step 1) and `JWT_SECRET` (any long random text). Wait for `MongoDB connected`.

**Terminal 2: frontend** (start from `smart-study-planner`)
```powershell
cd client
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```
Open http://localhost:5173

## Environment variables
- Server: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV`, `CLIENT_URL` (frontend address for CORS)
- Client: `VITE_API_URL`

## Test login
There is no built-in account. Click **Create an account** and register (password of 6+ characters).

## API
Base URL: `http://localhost:5000`. Session routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Body | Success |
|---|---|---|---|
| POST | /api/auth/register | name, email, password | 201 token, user |
| POST | /api/auth/login | email, password | 200 token, user |
| POST | /api/sessions | session fields | 201 session |
| GET | /api/sessions | none | 200 list |
| GET | /api/sessions/today?date=YYYY-MM-DD | none | 200 list |
| GET | /api/sessions/:id | none | 200 session |
| PUT | /api/sessions/:id | fields to change | 200 session |
| PATCH | /api/sessions/:id/status | status | 200 session |
| DELETE | /api/sessions/:id | none | 200 message |

## Postman testing
In Postman choose Body > raw > JSON.

Register: `{ "name": "Asha", "email": "asha@example.com", "password": "secret123" }`
Expected (201): `{ "token": "eyJ...", "user": { "id": "...", "name": "Asha", "email": "asha@example.com" } }`

Login: `{ "email": "asha@example.com", "password": "secret123" }` gives 200 with the same shape.

Copy the token into Authorization > Bearer Token.

Add session: `{ "subject": "Maths", "topic": "Probability", "studyDate": "2026-12-20", "duration": 60, "reminderTime": "18:30" }`
Expected (201): the same fields plus `_id`, `user`, `"status": "Pending"`, `createdAt`, `updatedAt`.

Update: `{ "duration": 90 }` gives 200 with the updated session.
Status: `{ "status": "Completed" }` gives 200 with `"status": "Completed"`.
Delete gives `{ "message": "Session deleted" }`.

Error checks: no token = 401; duration 0 = 400; duplicate email = 409; another user's session ID = 404.

## Deployment
**GitHub** (from the `smart-study-planner` folder; create an empty repository on github.com first)
```powershell
git init
git add .
git commit -m "Smart Study Planner"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

**Backend on Render:** New > Web Service > choose the repository. Root Directory `server`, Build Command `npm install`, Start Command `npm start`. Add `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (add after Netlify). In Atlas Network Access, allow Render's outbound IPs (shown in the service's Connect menu). `0.0.0.0/0` also works for a demo but allows connections from any address, so use a strong database password.

**Frontend on Netlify:** Add new site > Import from GitHub. Base directory `client`, Build command `npm run build`, Publish directory `client/dist`. Add `VITE_API_URL` = your Render URL, then deploy.

Finally set `CLIENT_URL` on Render to your Netlify URL (no trailing slash) and redeploy. A free Render service may take a while to wake up on the first request.

## AI-assisted development
**AI tool used:** Claude (Anthropic)

Sample prompts:
1. "Create Express REST APIs with Mongoose for study sessions, with JWT middleware so users can only access their own records."
2. "Build a React dashboard showing today's sessions, completion percentage, a CSS progress bar and reminder labels."
3. "My React app gets 401 or CORS errors from Express. Check the Authorization header, token handling and CORS settings."

**How the code was checked:** the frontend production build succeeded, backend files passed `node --check`, and the route modules loaded. Live database and API testing must be done with your own Atlas account:

- [ ] Register, log in, log out
- [ ] Add, edit, complete, delete a session
- [ ] Filters and dashboard totals
- [ ] Reminder labels (try a time a few minutes ahead)
- [ ] A second account cannot open the first account's session ID
- [ ] Mobile layout

Record any errors you find and how you fixed them here.

## Screenshots
Add your own: Login, Dashboard, Add session, All sessions, Mobile view.
