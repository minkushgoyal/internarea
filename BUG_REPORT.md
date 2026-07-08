# Internshala Clone Bug Report

Audit date: 2026-07-08

## Summary

The existing project routing, API URLs, backend route handlers, admin pages, internship pages, job pages, and application pages were audited and fixed. Frontend TypeScript and production build now pass.

One external blocker remains for live API verification on this machine: MongoDB Atlas rejected the current network/IP before the Express server could listen. This is not a code routing bug; the Atlas cluster/network access list must allow this machine's current public IP, or the app must point to another reachable MongoDB database.

## Bugs found and fixed

1. Frontend used `https://localhost:5000` while the Express backend serves local HTTP on port `5000`.
   - Fixed by adding one shared API config: `internarea/src/config/api.ts`.
   - Replaced hardcoded API URLs with `${API_URL}/...`.

2. Internship listing could show `0 Internships found` even when MongoDB had data because GET requests were hitting the wrong protocol/URL.
   - Fixed internship list API URL.
   - Added loading, error, and empty states.
   - Made filtering safe for missing `category` or `location`.

3. One application detail page had a corrupted API URL: `https://😔😔/api/application/:id`.
   - Replaced the entire page with a clean backend-backed implementation.

4. Correct internship detail route `/detailinternship/[id]` did not exist.
   - Added `/detailinternship/[id]`.
   - Kept the old misspelled `/detailiternship/[id]` route as a compatibility route.
   - Updated links to use `/detailinternship/:id`.

5. Homepage links pointed at incorrect detail routes.
   - Fixed internship detail links.
   - Fixed job detail links.

6. Backend middleware order and startup flow were fragile.
   - Moved CORS and JSON parsing before route mounting.
   - Added JSON 404 and error handlers.
   - Added a root JSON health response.
   - Server now connects to MongoDB before listening.

7. CORS was too narrow and could fail between `localhost` and `127.0.0.1`.
   - Allowed `http://localhost:3000`, `http://127.0.0.1:3000`, and `FRONTEND_URL`.
   - Enabled credentials support.

8. Backend route handlers had response bugs.
   - Fixed `res.json(...).status(...)` order.
   - Added `return` after 404 responses.
   - Added consistent JSON error responses for create/list/detail routes.
   - Added CastError handling for invalid MongoDB IDs.

9. POST route handlers could timeout because errors were logged but no response was sent.
   - Internship, job, and application POST routes now return JSON success/error responses.

10. Admin login response handling was invalid.
    - Replaced `res.send(401).send(...)` with proper `res.status(401).json(...)`.
    - Frontend admin login now posts to the shared API URL.

11. Application status values were inconsistent.
    - Backend uses `accepted`, `pending`, `rejected`.
    - Admin/user application pages now filter and color `accepted` correctly.

12. Application model did not include `availability`.
    - Added `availability` to the Mongoose schema.

13. Job schema did not preserve fields posted by the frontend.
    - Added `startDate` and `numberOfOpening`.
    - Kept old `StartDate` for backward compatibility.

14. Admin dashboard used hardcoded counts.
    - Dashboard now fetches internships, jobs, and applications from backend APIs.
    - Added loading and error states.

15. `/analytics`, `/settings`, and `/users` were placeholder/blank pages.
    - Added functional pages using existing project data.
    - Users are inferred from submitted applications because the current backend has no standalone user API/model.

16. Application pages could crash on incomplete user/application data.
    - Added safe optional reads and empty/loading/error states.

17. Next 15 no longer supports the old `next lint` command in this setup.
    - Updated frontend `lint` to run `tsc --noEmit`.

18. Backend `npm start` used nodemon directly.
    - Added `npm run dev` for nodemon.
    - Changed `npm start` to `node index.js`.
    - Added a backend syntax-checking `npm test`.

## Expected API routes after fixes

- `POST /api/internship`
- `GET /api/internship`
- `GET /api/internship/:id`
- `POST /api/job`
- `GET /api/job`
- `GET /api/job/:id`
- `POST /api/application`
- `GET /api/application`
- `GET /api/application/:id`
- `PUT /api/application/:id`
- `POST /api/admin/adminlogin`

## Verification performed

### Passed

- Backend syntax check:
  - `cd backend`
  - `npm run test`
  - Result: passed.

- Frontend type check:
  - `cd internarea`
  - `npm run lint`
  - Result: passed.

- Frontend production build:
  - `cd internarea`
  - `npm run build`
  - Result: passed.

- Verified no bad hardcoded API URLs remain:
  - No `https://localhost`
  - No Render URL
  - No corrupted emoji URL
  - Only the central default remains in `src/config/api.ts`: `http://localhost:5000/api`

### Blocked by external MongoDB Atlas access

Temporary backend endpoint probe:

- `GET http://localhost:5000/api/internship`
- `GET http://localhost:5000/api/job`
- `GET http://localhost:5000/api/application`

Result: Express could not start because MongoDB Atlas rejected the connection:

```text
Server startup failed: Could not connect to any servers in your MongoDB Atlas cluster.
One common reason is that you're trying to access the database from an IP that isn't whitelisted.
```

Fix needed outside the code:

1. Open MongoDB Atlas.
2. Go to Network Access.
3. Add the current public IP address, or temporarily allow local development access.
4. Confirm `backend/.env` has a valid `DATABASE_URL`.
5. Start the backend again with `npm start`.

After Atlas access is fixed, the endpoints should return JSON arrays for list routes.

## Run instructions

Backend:

```powershell
cd backend
npm install
copy .env.example .env
# Edit .env and set DATABASE_URL
npm start
```

Frontend:

```powershell
cd internarea
npm install
copy .env.example .env.local
npm run dev
```

Default URLs:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/api`

Admin login:

- Username: `admin`
- Password: `admin`

## Final page checklist

These pages are present in the production build:

- `/`
- `/internship`
- `/job`
- `/adminpanel`
- `/postInternship`
- `/postJob`
- `/detailinternship/[id]`
- `/detailjob/[id]`
- `/detailapplication/[id]`
- `/applications`
- `/userapplication`
- `/users`
- `/settings`
- `/analytics`

