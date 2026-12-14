# SRCW Final-Year Project Monitoring Portal (Vercel Edition)

Role-based multi-department web portal for managing final-year student projects at **Sri Ramakrishna College of Arts & Science for Women (SRCW)** (Academic Year **2026–2027**, Semester VI), adapted for **Vercel** deployment while preserving the existing UI, workflows, Firebase Google Sign-In authentication, Firestore database (`ai-studio-srcwprojectmanag-682349c6-9af1-455d-a6f3-83563c1165ce`), and Firestore Security Rules.

## Architecture Overview

- **Frontend**: Vite + TypeScript SPA in `web/` (`web/index.html`, `web/styles.css`, `web/src/*`), built to `dist/client`.
- **Backend / Serverless API**: Express 5 app in `src/app.ts`, exposed on Vercel via `api/index.ts` (and runnable locally via `server.ts`), providing:
  - `GET /api/health`
  - `GET /api/templates/:type/:format` (authenticated CSV/XLSX import template generation via `exceljs`)
  - `POST /api/reports/pdf` (authenticated 2-page A4 student review PDF via `src/pdfService.ts`)
  - `POST /api/reports/department-pdf` (authenticated multi-page A4 department progress PDF via `src/pdfService.ts`)
- **Authentication & Database**: Firebase Authentication (Google Sign-In) + Cloud Firestore (`firebase/firestore`) governed by `firestore.rules`. Server API routes verify Firebase ID tokens against Google's public JWKS via `jose`.

---

## 1. Project Requirements

- **Node.js**: v20.x or v22.x (recommended LTS) with `npm`, **or** **Bun** v1.x (matching `bun.lock`).
- **Git**: For uploading to a private GitHub repository.
- **Firebase Project**: Existing Firebase project (`gen-lang-client-0716138489`) and Firestore database (`ai-studio-srcwprojectmanag-682349c6-9af1-455d-a6f3-83563c1165ce`).
- **Vercel Account**: Connected to your GitHub account.

---

## 2. Installing Dependencies on Windows

1. Install **Node.js LTS (20.x or 22.x)** from [https://nodejs.org/](https://nodejs.org/) (or install **Bun** from [https://bun.sh/](https://bun.sh/)).
2. Open **PowerShell** inside the project folder `SRCW-Project-Monitoring-Portal-Vercel`:
   ```powershell
   # Using Bun (matches bun.lock)
   bun install

   # OR using npm
   npm install
   ```

---

## 3. Configuring Firebase

This repository includes `firebase-applet-config.json` (public Firebase Web SDK client configuration — safe to commit; contains no private keys or service-account credentials) and `firestore.rules`.

1. **Keep Existing Database & Rules Intact**:
   - Do **not** reset, delete, or recreate the Firestore database (`ai-studio-srcwprojectmanag-682349c6-9af1-455d-a6f3-83563c1165ce`).
   - Verify `firestore.rules` is deployed on your Firebase project if you manage rules via Firebase CLI (`firebase deploy --only firestore:rules`).
2. **Verify Google Sign-In Provider**:
   - In **Firebase Console → Authentication → Sign-in method**, ensure **Google** is enabled.
3. **Role Provisioning**:
   - Bootstrap Administrator email: `rpm122007@gmail.com` (defined in `web/src/firebase.ts` and `firestore.rules`).
   - All other `Administrator`, `Dean`, `HOD`, `Faculty`, and `Student` users are mapped via `users`, `user_invites`, and active `students` documents.

---

## 4. Setting Environment Variables

Because `firebase-applet-config.json` is included in the repository, all environment variables are **optional overrides**. Copy `.env.example` to `.env` for local overrides, or configure them in **Vercel → Project Settings → Environment Variables**:

| Variable | Scope | Description |
| --- | --- | --- |
| `FIREBASE_PROJECT_ID` | Server (`api/index.ts`) | Firebase Project ID (`gen-lang-client-0716138489`) |
| `FIREBASE_FIRESTORE_DATABASE_ID` | Server (`api/index.ts`) | Firestore Database ID (`ai-studio-srcwprojectmanag-682349c6-9af1-455d-a6f3-83563c1165ce`) |
| `VITE_FIREBASE_API_KEY` | Frontend (Vite build) | Public Firebase Web API Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Frontend (Vite build) | Firebase Auth domain (`gen-lang-client-0716138489.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Frontend (Vite build) | Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Frontend (Vite build) | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Frontend (Vite build) | Firebase Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Frontend (Vite build) | Firebase App ID |
| `VITE_FIREBASE_FIRESTORE_DATABASE_ID` | Frontend (Vite build) | Firestore Database ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Frontend (Vite build) | Optional Measurement ID |
| `PORT` | Local only | Local server port (defaults to `3000`; ignored on Vercel) |

> **Security Note**: Never commit `.env`, `.env.local`, `service-account*.json`, or private keys. `.gitignore` already excludes them.

---

## 5. Running Locally

Start the local development server (Express API + Vite middleware on `http://localhost:3000`):

```powershell
# Using npm
npm run dev

# Or using Bun
bun run dev
```

To test the production build locally:

```powershell
$env:NODE_ENV="production"
npm run build
npm start
```

Verify the health endpoint at `http://localhost:3000/api/health`.

---

## 6. Running Production Build Checks

Run type checking, Firestore rules linting, and production bundling before pushing to GitHub:

```powershell
npm run lint
npm run build
```

- `npm run lint` runs `tsc --noEmit && eslint firestore.rules`.
- `npm run build` runs `vite build && tsc -p tsconfig.server.json`, outputting the frontend bundle to `dist/client/` and compiled server files to `dist/`.

---

## 7. Creating and Uploading to GitHub

1. Create a new **Private** repository on GitHub (e.g., `srcw-project-monitoring-portal`).
2. From inside `SRCW-Project-Monitoring-Portal-Vercel`, initialize Git and push:
   ```powershell
   git init
   git add .
   git status
   git commit -m "Initial Vercel-ready release: SRCW Final-Year Project Monitoring Portal"
   git branch -M main
   git remote add origin https://github.com/<your-username-or-org>/srcw-project-monitoring-portal.git
   git push -u origin main
   ```
3. Confirm `node_modules/`, `dist/`, `.vercel/`, and `.env` are **not** tracked in `git status`.

---

## 8. Importing the Repository into Vercel

1. Sign in to [https://vercel.com/](https://vercel.com/) and click **Add New → Project**.
2. Import your private GitHub repository.
3. Confirm the build settings (automatically read from `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `vite build && tsc -p tsconfig.server.json`
   - **Output Directory**: `dist/client`
4. *(Optional)* Add override environment variables in **Project Settings → Environment Variables**.
5. Click **Deploy** and note your assigned URL (e.g., `https://<your-app>.vercel.app`).

---

## 9. Configuring Firebase Authorized Domains

Firebase Authentication blocks Google Sign-In popups from unlisted domains (`auth/unauthorized-domain`).

1. Open **Firebase Console** (`gen-lang-client-0716138489`) → **Authentication → Settings → Authorized domains**.
2. Click **Add domain** and add:
   - Your production Vercel domain (`<your-app>.vercel.app`)
   - Any custom domain (if configured in Vercel)
   - Any preview deployment domain you plan to test

---

## 10. Testing the Deployed Application

1. **API Health Check**:
   - Visit `https://<your-app>.vercel.app/api/health` and confirm `{ "ok": true, "projectId": "gen-lang-client-0716138489", ... }`.
2. **Authentication & RBAC Verification**:
   - Click **Sign In with Google** and test with:
     - **Unregistered / external Google account**: Must be rejected (`Access denied` / not provisioned).
     - **Student**: Sees only own profile, team, project, progress updates, milestones, and review report.
     - **Faculty Guide**: Sees only assigned students/projects; can verify milestones and record reviews.
     - **HOD**: Scoped to assigned department; can generate multi-page Department Progress Report PDF.
     - **Dean**: Institution-wide read-only dashboards and logs (writes denied by `firestore.rules`).
     - **Administrator**: Full management, user role invites, settings, and bulk CSV/XLSX template downloads.
3. **Serverless PDF & Template Endpoints**:
   - Download a bulk import template (`/api/templates/students/xlsx` and `.csv`) as Administrator.
   - Generate/download a Student Review PDF (`/api/reports/pdf`) and Department Progress Report PDF (`/api/reports/department-pdf`).
4. **Payload Limit Note**:
   - Vercel Serverless Functions enforce a **4.5 MB** request body limit on `POST /api/reports/pdf` and `POST /api/reports/department-pdf`.
