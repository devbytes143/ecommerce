package com.ecommerce.productservice.service;

import com.razorpay.Order;
import com.razorpay.Payment;

import java.math.BigDecimal;

public interface RazorpayService {

    Order createOrder(BigDecimal amount, String receipt);

    boolean verifyPaymentSignature(String orderId, String paymentId, String signature);

    Payment fetchPayment(String paymentId);

    boolean verifyWebhookSignature(String payload, String signature);
}