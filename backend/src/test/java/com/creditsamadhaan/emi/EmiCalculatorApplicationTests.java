package com.creditsamadhaan.emi;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class EmiCalculatorApplicationTests {
    @Autowired private MockMvc mockMvc;

    @Test
    void contextLoads() {
    }

    @Test
    void healthEndpointResponds() throws Exception {
        mockMvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"));
        mockMvc.perform(get("/actuator/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void calculatesEmiAtTheApplicationBoundary() throws Exception {
        mockMvc.perform(post("/api/v1/emi/calculate").contentType("application/json")
                .content("{\"loanAmount\":1000000,\"annualInterestRate\":8.5,\"tenureMonths\":60}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyEmi").value(20516.53))
                .andExpect(jsonPath("$.totalPayment").value(1230991.88))
                .andExpect(jsonPath("$.currency").value("INR"));
    }

    @Test
    void rejectsInvalidInputWithStructuredError() throws Exception {
        mockMvc.perform(post("/api/v1/emi/calculate").contentType("application/json")
                .content("{\"loanAmount\":10,\"annualInterestRate\":8.5,\"tenureMonths\":60}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.path").value("/api/v1/emi/calculate"))
                .andExpect(jsonPath("$.details.loanAmount").exists());
    }

    @Test
    void rejectsMalformedJsonWithStructuredError() throws Exception {
        mockMvc.perform(post("/api/v1/emi/calculate").contentType("application/json").content("{bad"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Request body is missing or malformed"));
    }

    @Test
    void openApiDocumentIsPublishedForDevelopment() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Smart EMI Calculator API"));
    }

    @Test
    void corsAllowsConfiguredDevelopmentFrontend() throws Exception {
        mockMvc.perform(options("/api/v1/emi/calculate")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }
}
