# Architecture

## Runtime boundary

The React app calls the backend through a centralized Axios instance at `/api`. Vite proxies this prefix to `http://localhost:8080` in local development. In Docker Compose the target is `http://backend:8080`. The backend CORS policy allows one configured frontend origin (default `http://localhost:5173`) for API routes.

## Frontend responsibilities

- `App.tsx`: calculator state, input controls, summary, loading and error presentation.
- `components/common/RangeInput.tsx`: accessible slider control paired with a numeric field.
- `components/emi/PaymentBreakdown.tsx`: chart and textual principal/interest proportions.
- `hooks/useEmiCalculation.ts`: debounce, request cancellation, stale response guard, and request state.
- `services/apiClient.ts` and `services/emiService.ts`: API base URL, timeout, endpoint, and safe error translation.
- `utils/validation.ts` and `utils/formatting.ts`: browser feedback and display formatting; no EMI formula is duplicated in the browser.

## Backend responsibilities

- `EmiController`: HTTP route, request validation boundary, and OpenAPI metadata.
- `EmiService`: calculation contract, independent from web framework concerns.
- `EmiServiceImpl`: BigDecimal reducing-balance formula, zero-rate branch, and monetary rounding.
- DTOs: validated request, successful response, and structured error response.
- `GlobalExceptionHandler`: stable HTTP error mapping with generic unexpected-error messages.
- `CorsConfig`, `OpenApiConfig`, and `application.yml`: cross-origin, docs, actuator, and logging settings.

There is no database or customer data storage. The calculator is stateless.
