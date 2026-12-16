package com.creditsamadhaan.emi.dto;

import java.math.BigDecimal;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Rounded estimate; total payment uses the unrounded mathematical EMI multiplied by tenure, rounded to cents")
public record EmiResponse(
        @Schema(example = "20516.53") BigDecimal monthlyEmi,
        @Schema(example = "1000000.00") BigDecimal principalAmount,
        @Schema(example = "230991.88") BigDecimal totalInterest,
        @Schema(example = "1230991.88") BigDecimal totalPayment,
        @Schema(example = "INR") String currency) { }
