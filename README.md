# Error Dictionary

Error Dictionary is a full-stack web app for finding explanations and fixes for common programming errors. Users can search approved entries, browse by technology, save useful fixes, and submit new entries for review.

## Features

- Search error messages and filter by JavaScript, React, Node, or MongoDB.
- Browse paginated results and view an error's meaning, causes, fix, and example.
- Create an account, sign in, save entries, and manage your submissions.
- Admin review for approving or rejecting submitted entries.
- Responsive interface with a persistent light/dark theme toggle.

## Pages

- Search
- Error details
- Login and signup
- Saved errors
- My submissions
- Add and edit entry
- Admin review
- Not found

## Tech Stack

- **Client:** React, React Router, Vite
- **Server:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Validation and auth:** Zod, JWT in an HTTP-only cookie, bcrypt
- **Tests:** Jest and Supertest

## Requirements

- Node.js and npm
- MongoDB, either local or hosted

## Setup

Install dependencies separately in each package:

```powershell
cd server
npm install
cd ..\client
npm install
```

Create `server/.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/error_dictionary
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

The client uses `http://localhost:5000` by default. To override it, create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000
```

## Run Locally

Start the API in one terminal:

```powershell
cd server
npm run dev
```

The API listens on port `5000`.

Start the client in another terminal:

```powershell
cd client
npm run dev
```

Vite prints the local client URL, normally `http://localhost:5173`.

## Seed Error Entries

To insert entries from `server/data/errors.json` without duplicating existing messages:

```powershell
cd server
node seedErrors.js
```

`server/seed.js` is an alternative seed script that **deletes all existing error entries before inserting its data**. Use it only with a disposable development database.

## Tests and Checks

Run server tests with a separate test database whose name ends with `_test`:

```dotenv
MONGO_URI_TEST=mongodb://127.0.0.1:27017/error_dictionary_test
```

Then run:

```powershell
cd server
npm test
```

Client checks:

```powershell
cd client
npm run lint
npm run build
```

## API Overview

The API base URL is `http://localhost:5000`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `GET` | `/api/errors` | Public | List approved entries |
| `GET` | `/api/errors/search?q=&category=` | Public | Search approved entries |
| `GET` | `/api/errors/:id` | Public | Read an approved entry |
| `POST` | `/api/auth/signup` | Public | Create an account |
| `POST` | `/api/auth/login` | Public | Sign in |
| `POST` | `/api/auth/logout` | Public | Sign out |
| `GET` | `/api/auth/me` | Signed in | Read the current user |
| `GET` | `/api/errors/mine` | Signed in | List your submissions |
| `POST` | `/api/errors` | Signed in | Submit an entry for review |
| `PUT` | `/api/errors/:id` | Owner or admin | Edit an entry |
| `GET` | `/api/errors/pending` | Admin | List entries awaiting review |
| `PATCH` | `/api/errors/:id/status` | Admin | Approve or reject an entry |
| `GET` | `/api/bookmarks` | Signed in | List saved approved entries |
| `POST` | `/api/bookmarks/:id` | Signed in | Save an entry |
| `DELETE` | `/api/bookmarks/:id` | Signed in | Remove a saved entry |

Public search only returns approved entries. New user submissions are pending until an admin reviews them.
