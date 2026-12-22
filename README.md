# LabTrack

Lab equipment booking system for a university department. Students see what is free and request
it for a date range. The lab admin approves requests, marks items as returned and manages stock.

| Part | Technology | Folder |
| --- | --- | --- |
| Frontend | React, Vite, served by nginx | `frontend/` |
| Backend | Node.js, Express REST API, JWT login | `backend/` |
| Database | PostgreSQL 16 | `database/` |
| Containers | Docker, Docker Compose | `*/Dockerfile`, `docker-compose.yml` |
| Pipeline | GitHub Actions | `.github/workflows/ci-cd.yml` |
| Kubernetes | kind (Kubernetes in Docker) | `kind-cluster.yaml`, `k8s/` |
| Browser tests | Selenium, Mocha | `selenium-tests/` |

Demo accounts: `student@labtrack.test` / `Student123!` and `admin@labtrack.test` / `Admin123!`

## Run without Docker

Needs Node.js 24 and PostgreSQL.

```
psql -U postgres -c "CREATE DATABASE labtrack"
psql -U postgres -d labtrack -f database/init.sql

cd backend
npm install
# copy .env.example to .env and set DB_PASSWORD
npm run dev

# in a second terminal
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Run with Docker Compose

```
docker compose up -d --build
docker compose ps
```

Open http://localhost:8080

## Run on Kubernetes

```
node scripts/set-image-owner.js <your-dockerhub-username>
kind create cluster --config kind-cluster.yaml
kubectl apply -f k8s/
kubectl get pods,svc -n labtrack
```

Open http://localhost:30080

## Tests

```
cd backend         && npm test                   # unit tests, no database needed
cd backend         && npm run test:integration   # needs the database running and .env set
cd frontend        && npm test
cd selenium-tests  && npm install && npm test    # needs the app running on port 8080
```

## Main API routes

| Method | Path | Who |
| --- | --- | --- |
| GET | `/api/health` | everyone |
| POST | `/api/auth/register`, `/api/auth/login` | everyone |
| GET | `/api/equipment` | logged in |
| POST, PUT, DELETE | `/api/equipment`, `/api/equipment/:id` | admin |
| GET | `/api/bookings/mine` | logged in |
| POST | `/api/bookings` | logged in |
| PATCH | `/api/bookings/:id/cancel` | owner |
| GET | `/api/bookings` | admin |
| PATCH | `/api/bookings/:id/status` | admin |
