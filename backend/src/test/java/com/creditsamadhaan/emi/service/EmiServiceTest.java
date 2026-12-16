package com.creditsamadhaan.emi.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import com.creditsamadhaan.emi.dto.EmiRequest;
import com.creditsamadhaan.emi.dto.EmiResponse;
import com.creditsamadhaan.emi.service.impl.EmiServiceImpl;
import org.junit.jupiter.api.Test;

class EmiServiceTest {
    private final EmiService service = new EmiServiceImpl();

    @Test
    void calculatesStandardReducingBalanceEmi() {
        EmiResponse result = service.calculate(new EmiRequest(new BigDecimal("1000000"), new BigDecimal("8.5"), 60));
        assertThat(result.monthlyEmi()).isEqualByComparingTo("20516.53");
        assertThat(result.totalPayment()).isEqualByComparingTo("1230991.88");
        assertThat(result.totalInterest()).isEqualByComparingTo("230991.88");
        assertThat(result.currency()).isEqualTo("INR");
    }

    @Test
    void calculatesZeroInterestLoan() {
        EmiResponse result = service.calculate(new EmiRequest(new BigDecimal("1000"), BigDecimal.ZERO, 3));
        assertThat(result.monthlyEmi()).isEqualByComparingTo("333.33");
        assertThat(result.totalPayment()).isEqualByComparingTo("1000.00");
        assertThat(result.totalInterest()).isEqualByComparingTo("0.00");
    }

    @Test
    void supportsBoundaryValues() {
        assertThat(service.calculate(new EmiRequest(new BigDecimal("1000"), BigDecimal.ZERO, 1)).monthlyEmi()).isEqualByComparingTo("1000.00");
        EmiResponse maximum = service.calculate(new EmiRequest(new BigDecimal("100000000"), new BigDecimal("36"), 360));
        assertThat(maximum.monthlyEmi()).isPositive();
        assertThat(maximum.totalPayment()).isPositive();
    }

    @Test
    void roundsHalfUpToCents() {
        EmiResponse result = service.calculate(new EmiRequest(new BigDecimal("1000.01"), BigDecimal.ZERO, 1));
        assertThat(result.monthlyEmi()).isEqualByComparingTo("1000.01");
    }
}
