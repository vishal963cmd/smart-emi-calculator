# Smart EMI Calculator backend

Spring Boot 3.5 API on Java 21. Run with `mvn spring-boot:run`. The reducing-balance calculation is available at `POST /api/v1/emi/calculate`; health is at `/actuator/health`. See [docs/API.md](../docs/API.md) for the contract and rounding policy. Production profile disables Swagger UI and OpenAPI endpoints.
