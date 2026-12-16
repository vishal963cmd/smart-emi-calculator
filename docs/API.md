# REST API

Base URL: `http://localhost:8080`. Requests and responses use JSON. No authentication or persistence is configured.

## Calculate an EMI

`POST /api/v1/emi/calculate`

Request fields are required and validated at the controller boundary:

| Field | Type | Constraints |
| --- | --- | --- |
| `loanAmount` | decimal | 1,000 through 100,000,000 inclusive |
| `annualInterestRate` | decimal | 0 through 36 inclusive, percent per annum |
| `tenureMonths` | integer | 1 through 360 inclusive |

```json
{"loanAmount":1000000,"annualInterestRate":8.5,"tenureMonths":60}
```

Successful response `200 OK`:

```json
{"monthlyEmi":20516.53,"principalAmount":1000000.00,"totalInterest":230991.88,"totalPayment":1230991.88,"currency":"INR"}
```

The calculation uses the standard reducing-balance formula and a 0% interest special case. `BigDecimal` arithmetic uses 24 significant digits and monetary outputs round `HALF_UP` to two decimal places. `totalPayment` is calculated from the unrounded mathematical EMI times the number of months; `totalInterest` is total payment less principal. The displayed monthly amount is independently rounded, so its repeated sum can differ slightly from total payment.

## Errors

Errors use `ApiErrorResponse` and never return a stack trace:

```json
{
  "timestamp":"2026-12-16T12:00:00Z",
  "status":400,
  "error":"Bad Request",
  "message":"Request validation failed",
  "path":"/api/v1/emi/calculate",
  "details":{"loanAmount":"Loan amount must be at least 1000"}
}
```

| Status | Cases |
| --- | --- |
| 400 | Missing or malformed JSON, invalid field values |
| 422 | Calculation arithmetic cannot be completed |
| 500 | Unexpected server failure, with a generic message |

## Health and OpenAPI

- `GET /actuator/health` returns the standard Actuator health status; it is the only exposed actuator endpoint.
- Swagger UI: `/swagger-ui.html`
- OpenAPI document: `/v3/api-docs`
