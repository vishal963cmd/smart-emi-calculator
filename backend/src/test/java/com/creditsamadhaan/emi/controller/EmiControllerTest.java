package com.creditsamadhaan.emi.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import com.creditsamadhaan.emi.dto.EmiRequest;
import com.creditsamadhaan.emi.dto.EmiResponse;
import com.creditsamadhaan.emi.exception.GlobalExceptionHandler;
import com.creditsamadhaan.emi.service.EmiService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(EmiController.class)
@Import(GlobalExceptionHandler.class)
class EmiControllerTest {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private EmiService emiService;

    @Test
    void delegatesValidCalculationAndReturnsResult() throws Exception {
        given(emiService.calculate(any(EmiRequest.class))).willReturn(new EmiResponse(
                new BigDecimal("20516.53"), new BigDecimal("1000000.00"), new BigDecimal("230991.88"), new BigDecimal("1230991.88"), "INR"));

        mockMvc.perform(post("/api/v1/emi/calculate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"loanAmount\":1000000,\"annualInterestRate\":8.5,\"tenureMonths\":60}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyEmi").value(20516.53));
        verify(emiService).calculate(any(EmiRequest.class));
    }

    @Test
    void unexpectedServiceFailureDoesNotLeakInternalDetails() throws Exception {
        given(emiService.calculate(any(EmiRequest.class))).willThrow(new IllegalStateException("internal secret detail"));
        mockMvc.perform(post("/api/v1/emi/calculate").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"loanAmount\":1000000,\"annualInterestRate\":8.5,\"tenureMonths\":60}"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("An unexpected error occurred"))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("internal secret detail"))));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"loanAmount\":-1,\"annualInterestRate\":8.5,\"tenureMonths\":60}",
            "{\"loanAmount\":100000001,\"annualInterestRate\":8.5,\"tenureMonths\":60}",
            "{\"loanAmount\":1000,\"annualInterestRate\":-0.1,\"tenureMonths\":60}",
            "{\"loanAmount\":1000,\"annualInterestRate\":36.1,\"tenureMonths\":60}",
            "{\"loanAmount\":1000,\"annualInterestRate\":8.5,\"tenureMonths\":0}",
            "{\"loanAmount\":1000,\"annualInterestRate\":8.5,\"tenureMonths\":361}",
            "{\"loanAmount\":null,\"annualInterestRate\":8.5,\"tenureMonths\":60}",
            "{\"loanAmount\":1000,\"annualInterestRate\":null,\"tenureMonths\":60}",
            "{\"loanAmount\":1000,\"annualInterestRate\":8.5,\"tenureMonths\":null}"
    })
    void rejectsOutOfRangeAndMissingFields(String requestJson) throws Exception {
        mockMvc.perform(post("/api/v1/emi/calculate").contentType(MediaType.APPLICATION_JSON).content(requestJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.details").isMap());
        verifyNoInteractions(emiService);
    }
}
