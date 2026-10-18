package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.service.RazorpayService;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class RazorpayServiceImpl implements RazorpayService {

    private final RazorpayClient razorpayClient;
    private final String razorpaySecret;
    private final String webhookSecret;

    public RazorpayServiceImpl(RazorpayClient razorpayClient, @Value("${razorpay.key-secret}") String razorpaySecret, @Value("${razorpay.webhook-secret}") String webhookSecret) {
        this.razorpayClient = razorpayClient;
        this.razorpaySecret = razorpaySecret;
        this.webhookSecret = webhookSecret;
    }

    @Override
    public com.razorpay.Order createOrder(BigDecimal amount, String receipt) {
        try {
            long amountInPaise = amount.multiply(BigDecimal.valueOf(100)).longValueExact();

            JSONObject options = new JSONObject();

            options.put("amount", amountInPaise);
            options.put("currency", "INR");
            options.put("receipt", receipt);

            return razorpayClient.orders.create(options);

        } catch (RazorpayException e) {
            throw new RuntimeException("Unable to create Razorpay order", e);
        }
    }

    @Override
    public boolean verifyPaymentSignature(String orderId, String paymentId, String signature) {
        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", orderId);
            options.put("razorpay_payment_id", paymentId);
            options.put("razorpay_signature", signature);

            return Utils.verifyPaymentSignature(options, razorpaySecret);

        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public com.razorpay.Payment fetchPayment(String paymentId) {
        try {
            return razorpayClient.payments.fetch(paymentId);
        } catch (RazorpayException e) {
            throw new RuntimeException("Unable to fetch Razorpay payment", e);
        }
    }

    @Override
    public boolean verifyWebhookSignature(String payload, String signature) {
        try {
            return Utils.verifyWebhookSignature(
                    payload,
                    signature,
                    webhookSecret
            );
        } catch (Exception e) {
            return false;
        }
    }
}