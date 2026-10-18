package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.request.VerifyPaymentRequest;
import com.ecommerce.productservice.dto.response.PaymentResponse;

public interface PaymentService {
    PaymentResponse verifyPayment(String email, VerifyPaymentRequest request);
}