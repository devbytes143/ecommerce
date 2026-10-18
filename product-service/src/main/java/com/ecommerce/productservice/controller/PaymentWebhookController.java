package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.service.PaymentWebhookService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentWebhookController {

    private final PaymentWebhookService paymentWebhookService;

    public PaymentWebhookController(
            PaymentWebhookService paymentWebhookService) {

        this.paymentWebhookService = paymentWebhookService;
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody String payload,
                                                @RequestHeader("X-Razorpay-Signature") String signature,
                                                @RequestHeader(value = "x-razorpay-event-id", required = false) String eventId) {
        System.out.println("========== RAZORPAY WEBHOOK ==========");
        System.out.println("Event ID: " + eventId);
        System.out.println("Signature: " + signature);
        System.out.println("Payload: " + payload);
        System.out.println("======================================");
        paymentWebhookService.handleWebhook(payload, signature, eventId);
        return ResponseEntity.ok("Webhook processed");
    }
}