package com.creditsamadhaan.emi.controller;

import com.creditsamadhaan.emi.dto.EmiRequest;
import com.creditsamadhaan.emi.dto.EmiResponse;
import com.creditsamadhaan.emi.service.EmiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/emi")
@Tag(name = "EMI Calculator", description = "Reducing-balance loan repayment estimates")
public class EmiController {
    private static final Logger log = LoggerFactory.getLogger(EmiController.class);
    private final EmiService emiService;

    public EmiController(EmiService emiService) { this.emiService = emiService; }

    @PostMapping(value = "/calculate", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Calculate a monthly EMI", description = "Calculates a reducing-balance EMI. Currency outputs are rounded HALF_UP to two decimals; total payment is based on the unrounded mathematical EMI multiplied by tenure, then rounded.", responses = {
            @ApiResponse(responseCode = "200", description = "Calculation completed", content = @Content(schema = @Schema(implementation = EmiResponse.class))),
            @ApiResponse(responseCode = "400", description = "Invalid request values"),
            @ApiResponse(responseCode = "500", description = "Calculation failed")
    })
    public EmiResponse calculate(@Valid @RequestBody EmiRequest request) {
        log.debug("EMI calculation requested");
        EmiResponse response = emiService.calculate(request);
        log.debug("EMI calculation completed");
        return response;
    }
}
