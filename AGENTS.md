# Repository Guidelines

Welcome to the FCKFSH app. Follow the practices below to keep backend and frontend code aligned.

## Project Structure & Module Organization
Backend lives in `backend/` (Express + Sequelize). Business logic sits in `controllers/`, `services/`, and `middlewares/`; reusable helpers in `utils/`; persistent schema under `migrations/` and SQL snapshots in `backups/`. API entry point is `server.js`, with routing aggregated in `routes/index.js`. Frontend React code is under `frontend/src/`. Feature composites reside in `components/`, cross-cutting hooks and contexts in `hooks/` and `context/`, assets in `public/` and `src/assets/`. Batch scripts in the repo root orchestrate local workflows.

## Build, Test, and Development Commands
- `cd backend && npm install` � install backend dependencies (repeat in `frontend/`).
- `cd backend && npm run dev` � hot-reloads the API via Nodemon.
- `cd frontend && npm run dev` � launches the Vite dev server on port 5173.
- `start-dev.bat` � spawns backend, frontend, and Cloudflare tunnel windows.
- `cd backend && npm run migrate` or `db:migrate-with-env` � apply Sequelize migrations with or without `.env`.
- `cd frontend && npm run lint` � run ESLint across React sources.

## Coding Style & Naming Conventions
Stick to modern ES modules on the frontend and CommonJS on the backend. Use two-space indentation, trailing semicolons in Node files, and descriptive camelCase for variables/functions. Components, controllers, and services are PascalCase, routes and middleware stay camelCase. Run the provided lint command before pushing; do not disable rules without explaining why.

## Testing Guidelines
Automated tests are pending. For now, add lightweight Jest + Supertest suites under `backend/tests/` for new endpoints and document manual verification steps in your PR. Frontend UI changes should include Storybook links or screenshots until component testing is formalized. Keep API stubs in sync with `frontend/src/services`.

## Commit & Pull Request Guidelines
Recent history favors concise titles like `utils: normalize brand slugs` or `fix/Translate`. Use the imperative mood, scope prefixes when relevant, and reference issue IDs when closing work. PRs should outline intent, testing evidence, migration impact, and screenshots for UI shifts. Request review from both backend and frontend owners when touching shared contracts.

## Environment & Deployment Notes
Copy `backend/.env.example` to `.env` and supply database credentials before running migrations. Generated uploads in `backend/uploads/` are ignored in git; avoid committing local assets. Cloudflare tunnel names are configured in `start-dev.bat`; coordinate any changes with DevOps so shared tunnels remain stable.