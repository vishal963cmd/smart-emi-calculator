package com.creditsamadhaan.emi.service;

import com.creditsamadhaan.emi.dto.EmiRequest;
import com.creditsamadhaan.emi.dto.EmiResponse;

public interface EmiService {
    EmiResponse calculate(EmiRequest request);
}
