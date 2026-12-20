# Smart EMI Calculator

A responsive full stack reducing-balance EMI estimator for the Credit Samadhaan Software Engineer assessment. The calculator sends validated loan assumptions to a stateless Spring Boot API; the server is the source of truth for every EMI result. This is an estimate, not an offer or a lender repayment schedule.

## Features

- Loan amount, annual rate, and tenure controls with synchronized sliders and numeric inputs.
- Backend calculated monthly EMI, principal, total interest, and total payment.
- Indian currency formatting and principal versus interest chart with a text equivalent.
- Inline validation, loading and API error states, reset controls, and cancellation of superseded requests.
- OpenAPI docs, a health endpoint, and a consistent JSON error format.

## Technology

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, Axios, Recharts, Lucide React, Vitest, React Testing Library.

**Backend:** Java 21, Spring Boot 3.5, Maven, Spring Web, Validation, Actuator, Springdoc OpenAPI, SLF4J/Logback, JUnit 5, Mockito.

## Architecture

The frontend under `frontend/src` separates UI components, input validation/formatting, API types, and services. `useEmiCalculation` debounces valid input changes and aborts older requests. The API client owns the base URL and timeout. In development, `/api/actuator/health` is rewritten to the backend health endpoint; `/api/v1/...` keeps its prefix when proxied.

The backend under `backend/src/main/java/com/creditsamadhaan/emi` separates the HTTP controller, request/response DTOs, service interface and calculation implementation, validation error handling, CORS, and OpenAPI setup. The service uses `BigDecimal` and has no dependency on Spring MVC or the UI.

```text
Browser → Vite /api proxy → POST /api/v1/emi/calculate → controller validation → EMI service
```

## EMI formula and rounding

For principal `P`, monthly rate `r = annual rate / 1200`, and `n` months:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

At 0% interest, EMI is `P / n`. The backend evaluates the calculation with 24 significant digits, then rounds monetary outputs to two decimal places using `HALF_UP`. Total payment uses the unrounded mathematical EMI multiplied by the tenure, rounded to cents; total interest is total payment minus the rounded principal. Consequently, total payment can differ by a few paise from the displayed rounded monthly EMI multiplied by months.

For the default ₹10,00,000, 8.5%, 60 month inputs, the formula gives a monthly EMI of ₹20,516.53 and a total payment of ₹12,30,991.88. This corrects the inconsistent example value in the initial assessment prompt.

### Validation rules

| Input | Inclusive range |
| --- | ---: |
| Loan amount | ₹1,000 to ₹10,00,00,000 |
| Annual interest | 0% to 36% |
| Tenure | 1 to 360 whole months |

Both the browser and the API validate these limits. Backend validation remains authoritative.

## Prerequisites

- Node.js 20+ and npm 10+
- Java 21 and Maven 3.9+
- Docker Compose is optional

## Run locally

Terminal 1, from `backend/` (PowerShell; set this to your installed JDK 21 directory):

```powershell
$env:JAVA_HOME = '<path-to-jdk-21>'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
mvn spring-boot:run
```

Terminal 2, from `frontend/`:

```sh
npm ci
npm run dev
```

Open http://localhost:5173. The Vite development server proxies `/api` to `http://localhost:8080`.

### Environment

Copy `frontend/.env.example` to `frontend/.env.local` only when overriding the frontend API base path during development. Production builds always use the same-origin `/api` path so Vercel can apply the API rewrites. Vite’s development proxy target can be set with `VITE_API_PROXY_TARGET`. The backend accepts one frontend origin using `FRONTEND_ORIGIN` (default `http://localhost:5173`). It uses Render’s `PORT` when supplied, then `SERVER_PORT`, then `8080`.

## API

See [docs/API.md](docs/API.md) for full request, response, error, and validation details.

- `POST http://localhost:8080/api/v1/emi/calculate`
- `GET http://localhost:8080/actuator/health`
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

Example request:

```json
{"loanAmount":1000000,"annualInterestRate":8.5,"tenureMonths":60}
```

Example response:

```json
{"monthlyEmi":20516.53,"principalAmount":1000000.00,"totalInterest":230991.88,"totalPayment":1230991.88,"currency":"INR"}
```

## Tests and builds

Frontend (from `frontend/`):

```sh
npm run test:run
npm run test:coverage
npm run lint
npx tsc --noEmit
npm run build
```

Backend (from `backend/`):

```sh
mvn clean test
mvn clean verify
mvn package
```

Testing approach and coverage scope are described in [docs/TESTING.md](docs/TESTING.md).

## Docker

Docker is optional for local development. From the root:

```sh
docker compose up --build
```

The UI is exposed on port 5173 and the API on port 8080. The frontend container uses the `backend` Compose service as its Vite proxy target. Docker build and runtime verification status is reported separately; it is not implied by the local Maven and Vite builds.

## Production build and deployment

Build the frontend with `npm run build`; the static output is `frontend/dist`. Build the API with `mvn package`; the executable jar is in `backend/target`.

The expected deployment targets are Render (Docker service rooted at `backend`, health check `/actuator/health`) and the existing Vercel frontend project (root directory `frontend`, build command `npm run build`, output directory `dist`). `frontend/vercel.json` routes same-origin `/api/*` requests to the Render API and provides the SPA fallback. Production code always uses `/api`, even if a stale `VITE_API_BASE_URL` value exists in Vercel settings. Platform dashboard environment variables and deployment state must be checked in Render and Vercel; this repository does not claim that a deployment has succeeded.

## Screenshots

Screenshots are not included yet. Before publishing, add desktop and mobile captures under `docs/screenshots/` and link them here.

## Project structure

```text
frontend/src/{app,components,features,hooks,services,types,utils,constants,styles,test}
backend/src/main/java/com/creditsamadhaan/emi/{controller,service,dto,exception,config,constants,util}
backend/src/test/java/com/creditsamadhaan/emi/{controller,service}
docs/{API,ARCHITECTURE,TESTING}.md
```

## Known limitations and future work

- This is a mathematical estimator; lender fees, payment dates, rate changes, insurance, and rounding schedules are outside the estimate.
- No persistence, authentication, or customer data storage is present.
- Add optional amortization schedules, downloadable summaries, broader browser-level testing, and deployment automation only if the product requirements call for them.

## Repository publishing

The workspace is prepared as a project, but no remote repository is configured and nothing has been pushed. To publish after creating your own empty repository:

```sh
git init
git add .
git commit -m "Build Smart EMI Calculator"
git branch -M main
git remote add origin <your-repository-url>
git push -u origin main
```
