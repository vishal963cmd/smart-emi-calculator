package com.creditsamadhaan.emi.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI smartEmiOpenApi() {
        return new OpenAPI().info(new Info().title("Smart EMI Calculator API").version("v1").description("API foundation for Smart EMI Calculator."));
    }
}
