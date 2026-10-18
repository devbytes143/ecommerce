package com.ecommerce.productservice.service;

public interface PaymentWebhookService {
    void handleWebhook(String payload, String signature, String eventId);
}