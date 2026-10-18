package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.request.VerifyPaymentRequest;
import com.ecommerce.productservice.dto.response.PaymentResponse;
import com.ecommerce.productservice.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/verify")
    public ResponseEntity<PaymentResponse> verifyPayment(Authentication authentication, @Valid @RequestBody VerifyPaymentRequest request) {
        return ResponseEntity.ok(paymentService.verifyPayment(authentication.getName(), request));
    }
}