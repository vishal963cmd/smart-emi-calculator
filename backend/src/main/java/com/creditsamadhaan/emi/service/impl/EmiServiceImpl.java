package com.creditsamadhaan.emi.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import com.creditsamadhaan.emi.constants.EmiConstants;
import com.creditsamadhaan.emi.dto.EmiRequest;
import com.creditsamadhaan.emi.dto.EmiResponse;
import com.creditsamadhaan.emi.exception.EmiCalculationException;
import com.creditsamadhaan.emi.service.EmiService;
import org.springframework.stereotype.Service;

@Service
public class EmiServiceImpl implements EmiService {
    @Override
    public EmiResponse calculate(EmiRequest request) {
        try {
            BigDecimal principal = request.loanAmount();
            BigDecimal rate = request.annualInterestRate().divide(BigDecimal.valueOf(1200), EmiConstants.CALCULATION_CONTEXT);
            int months = request.tenureMonths();

            BigDecimal rawEmi;
            if (rate.signum() == 0) {
                rawEmi = principal.divide(BigDecimal.valueOf(months), EmiConstants.CALCULATION_CONTEXT);
            } else {
                BigDecimal growth = BigDecimal.ONE.add(rate).pow(months, EmiConstants.CALCULATION_CONTEXT);
                rawEmi = principal.multiply(rate, EmiConstants.CALCULATION_CONTEXT).multiply(growth, EmiConstants.CALCULATION_CONTEXT)
                        .divide(growth.subtract(BigDecimal.ONE), EmiConstants.CALCULATION_CONTEXT);
            }

            BigDecimal monthlyEmi = money(rawEmi);
            BigDecimal roundedPrincipal = money(principal);
            BigDecimal totalPayment = money(rawEmi.multiply(BigDecimal.valueOf(months), EmiConstants.CALCULATION_CONTEXT));
            BigDecimal totalInterest = money(totalPayment.subtract(roundedPrincipal));
            return new EmiResponse(monthlyEmi, roundedPrincipal, totalInterest, totalPayment, EmiConstants.CURRENCY);
        } catch (ArithmeticException | NullPointerException exception) {
            throw new EmiCalculationException("Unable to calculate EMI for the supplied values", exception);
        }
    }

    private BigDecimal money(BigDecimal amount) {
        return amount.setScale(EmiConstants.MONEY_SCALE, RoundingMode.HALF_UP);
    }
}
