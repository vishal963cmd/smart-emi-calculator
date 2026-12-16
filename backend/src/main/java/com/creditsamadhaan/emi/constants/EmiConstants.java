package com.creditsamadhaan.emi.constants;

import java.math.MathContext;
import java.math.RoundingMode;

public final class EmiConstants {
    public static final int MONEY_SCALE = 2;
    public static final MathContext CALCULATION_CONTEXT = new MathContext(24, RoundingMode.HALF_UP);
    public static final String CURRENCY = "INR";

    private EmiConstants() { }
}
