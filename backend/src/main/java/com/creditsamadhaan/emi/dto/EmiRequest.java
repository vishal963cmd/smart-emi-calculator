package com.creditsamadhaan.emi.dto;

import java.math.BigDecimal;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

@Schema(description = "Loan parameters for a reducing-balance EMI estimate")
public record EmiRequest(
        @NotNull(message = "Loan amount is required")
        @DecimalMin(value = "1000", message = "Loan amount must be at least 1000")
        @DecimalMax(value = "100000000", message = "Loan amount must not exceed 100000000")
        @Schema(example = "1000000", minimum = "1000", maximum = "100000000") BigDecimal loanAmount,

        @NotNull(message = "Annual interest rate is required")
        @DecimalMin(value = "0", message = "Annual interest rate cannot be negative")
        @DecimalMax(value = "36", message = "Annual interest rate must not exceed 36")
        @Schema(example = "8.5", minimum = "0", maximum = "36") BigDecimal annualInterestRate,

        @NotNull(message = "Tenure in months is required")
        @Min(value = 1, message = "Tenure must be at least 1 month")
        @Max(value = 360, message = "Tenure must not exceed 360 months")
        @Schema(example = "60", minimum = "1", maximum = "360") Integer tenureMonths) { }
