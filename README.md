# 🥛 Tuljai Dairy — Dairy Management System

Manage dairy customers, daily milk entries (morning / evening), payments and complete statements with a running balance. Hindi, Marathi and English.

| Part | Tech | Folder |
|------|------|--------|
| Backend | Java 21 · Spring Boot 3 · Spring Data JPA · Spring Security (JWT) | [`springboot-backend/`](springboot-backend/) |
| Frontend | React 19 · Vite · React Router | [`react-frontend/`](react-frontend/) |
| Database | MySQL 8 | — |

> The old Node.js version is still in `backend/` and `frontend/`. The Spring Boot backend uses the **same tables and API routes**, so it works with the existing MySQL database and existing passwords.

---

## ⚡ Quick start (Windows)

1. Make sure MySQL is running and `springboot-backend/.env` has your DB password (copy from `.env.example`).
2. Close any old `frontend/` dev server (it also uses port 5173).
3. Double-click **`start-dairy.cmd`** — it starts the backend and frontend and opens http://localhost:5173.

## 1. Requirements

- **Java 21** (no Maven install needed — the project ships with `mvnw`)
- **Node.js 18+**
- **MySQL 8** running locally (or a cloud MySQL such as Aiven)

## 2. Run the backend

```bash
cd springboot-backend

# Windows
mvnw.cmd spring-boot:run
# macOS / Linux
./mvnw spring-boot:run
```

By default it connects to `jdbc:mysql://localhost:3306/tuljai_dairy` with user `root` / password `root` and creates the database and tables automatically. Change them with environment variables (see [`springboot-backend/.env.example`](springboot-backend/.env.example)):

| Variable | Purpose |
|----------|---------|
| `DB_URL` | JDBC URL, e.g. `jdbc:mysql://HOST:PORT/DB?sslMode=REQUIRED` for Aiven |
| `DB_USER`, `DB_PASSWORD` | MySQL login |
| `JWT_SECRET` | Secret used to sign login tokens — **set a long random value in production** |
| `CORS_ORIGINS` | Allowed frontend URLs, comma separated (default `*`) |
| `PORT` | Server port (default `5000`) |
| `MSG91_AUTH_KEY`, `MSG91_FLOW_ID`, `MSG91_SENDER_ID` | Optional SMS on milk / payment entry |

PowerShell example:

```powershell
$env:DB_PASSWORD="mypassword"; $env:JWT_SECRET="something-long-and-random"; .\mvnw.cmd spring-boot:run
```

Run the tests (uses an in-memory database, MySQL not needed):

```bash
./mvnw test
```

Build a jar: `./mvnw package` → `target/tuljai-dairy-1.0.0.jar` (`java -jar target/tuljai-dairy-1.0.0.jar`). A `Dockerfile` is included for hosts like Render.

## 3. Run the frontend

```bash
cd react-frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm run dev              # http://localhost:5173
```

Production build: `npm run build` → `dist/`.

## 4. API

All routes except `/api/auth/*` need `Authorization: Bearer <token>`.

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register dairy owner |
| POST | `/api/auth/login` | Login → `{ token, user }` |
| GET / PUT | `/api/user/profile` | Get / update profile |
| PUT | `/api/user/change-password` | Change password |
| GET | `/api/dashboard` | Totals, today's milk & payments, recent transactions |
| GET / POST | `/api/customers` | List / add customers |
| GET / PUT / DELETE | `/api/customers/{id}` | Get / update / delete (soft) customer |
| GET | `/api/customers/{id}/details` | Customer + summary + milk, payment & statement history |
| POST | `/api/milk` | Add milk entry |
| GET | `/api/milk/customer/{customerId}` | Milk history |
| GET / PUT / DELETE | `/api/milk/{id}` | Get / update / delete milk entry |
| POST | `/api/payment` | Add payment |
| GET | `/api/payment/customer/{customerId}` | Payment history |
| GET / PUT / DELETE | `/api/payment/{id}` | Get / update / delete payment |
| GET | `/api/statement/customer/{customerId}` | Full statement with running balance |
| GET | `/api/ledger/customer/{customerId}` | Ledger (newest first) |

## 5. How balances work

- Milk entry → ledger **credit** (customer owes more)
- Payment → ledger **debit**
- Balance = opening balance + credits − debits, recalculated after every add / edit / delete
- Positive balance = **Due**, negative = **Advance**
