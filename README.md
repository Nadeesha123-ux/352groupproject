# Project README

This repository contains a React + TypeScript frontend (Vite) and a Java Spring Boot backend (inside the `backend/` folder).

## Frontend configuration

The frontend expects a base URL for the backend API to be provided via an environment variable named `VITE_API_BASE`.

- Purpose: Allows the app to work in different environments (dev, staging, production) without changing source code.
- Format: A full origin, e.g. `http://localhost:8080` or `https://api.example.com` (no trailing `/`).

Usage:
- Create a `.env` file in the project root for local development and add:

  VITE_API_BASE=http://localhost:8080

- The project includes `.env.example` with the example setting.

## Images / Uploads

- Backend stores uploaded images in a folder and serves them under the path `/uploads/*`.
- The backend sometimes saves the image value in the database as either:
  - an absolute URL (starts with `http://` or `https://`), or
  - a leading-slash path like `/uploads/1759..._file.png`, or
  - a bare filename like `1759..._file.png`.

- The frontend uses a helper `src/utils/api.ts` with `buildImageUrl(image)` which resolves all three cases:
  - If `image` is an absolute URL it is returned unchanged.
  - If `image` starts with `/`, it is prefixed with `VITE_API_BASE`.
  - If `image` is a bare filename, it assumes the file is under `/uploads/` and prefixes accordingly.

This ensures event/package/menu images render correctly whether the DB stored paths in different formats.

## Troubleshooting

- If images are broken in the UI, check:
  1. `VITE_API_BASE` points to your backend (no trailing slash).
  2. The backend `uploads` folder contains the expected files.
  3. Inspect the frontend network tab — image `src` should start with `http://...`.

- If API calls return 500 errors:
  - Check the backend logs for a stacktrace.
  - The frontend now parses server error JSON when possible and logs details to the console.

## Running

- Install dependencies:

  npm install

- Start development server:

  npm run dev

- Build for production:

  npm run build

- Run tests:

  npx vitest run


If you'd like, I can add an explicit troubleshooting script or a health endpoint check in the frontend.
