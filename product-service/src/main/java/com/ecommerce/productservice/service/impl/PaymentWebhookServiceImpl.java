package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.entity.Order;
import com.ecommerce.productservice.entity.Payment;
import com.ecommerce.productservice.enums.OrderStatus;
import com.ecommerce.productservice.enums.PaymentStatus;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.repository.OrderRepository;
import com.ecommerce.productservice.repository.PaymentRepository;
import com.ecommerce.productservice.service.PaymentWebhookService;
import com.ecommerce.productservice.service.RazorpayService;
import jakarta.transaction.Transactional;
import org.json.JSONObject;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@Transactional
public class PaymentWebhookServiceImpl implements PaymentWebhookService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final RazorpayService razorpayService;

    public PaymentWebhookServiceImpl(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            RazorpayService razorpayService) {

        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.razorpayService = razorpayService;
    }

    @Override
    public void handleWebhook(String payload, String signature, String eventId) {

        boolean validSignature = razorpayService.verifyWebhookSignature(payload, signature);

        if (!validSignature) {
            throw new IllegalArgumentException("Invalid Razorpay webhook signature");
        }

        JSONObject webhook = new JSONObject(payload);

        String event = webhook.getString("event");

        switch (event) {
            case "payment.captured": handlePaymentCaptured(webhook, eventId);break;

            case "payment.failed": handlePaymentFailed(webhook, eventId);break;

            default:// Ignore events that ShopX does not handle yet.
                break;
        }
    }

    private void handlePaymentCaptured(JSONObject webhook, String eventId) {
        JSONObject paymentEntity = webhook.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");

        String razorpayPaymentId = paymentEntity.getString("id");

        String razorpayOrderId = paymentEntity.getString("order_id");

        String razorpayStatus = paymentEntity.getString("status");

        String razorpayCurrency = paymentEntity.getString("currency");

        Long razorpayAmount =paymentEntity.getLong("amount");

        Payment payment = paymentRepository.findByGatewayOrderId(razorpayOrderId)
                        .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        /*
         * Idempotency:
         * If this exact webhook event was already processed,
         * don't process it again.
         */
        if (eventId != null) {
            boolean alreadyProcessed = paymentRepository.findByGatewayEventId(eventId).isPresent();
            if (alreadyProcessed) {
                return;
            }
        }

        /*
         * If payment is already PAID, we don't change
         * the payment state again.
         *
         * But we can still store the webhook event ID.
         */
        if (payment.getStatus() == PaymentStatus.PAID) {
            if (eventId != null && payment.getGatewayEventId() == null) {
                payment.setGatewayEventId(eventId);
                paymentRepository.save(payment);
            }
            return;
        }

        /*
         * Verify Razorpay payment status.
         */
        if (!"captured".equalsIgnoreCase(razorpayStatus)) {
            throw new IllegalArgumentException("Razorpay payment is not captured");
        }

        /*
         * Verify Razorpay order ID.
         */
        if (!razorpayOrderId.equals(payment.getGatewayOrderId())) {
            throw new IllegalArgumentException("Payment does not belong to this Razorpay order");
        }

        /*
         * Verify currency.
         */
        if (!razorpayCurrency.equalsIgnoreCase(payment.getCurrency())) {
            throw new IllegalArgumentException("Payment currency does not match");
        }

        /*
         * Verify amount.
         *
         * Our DB stores rupees.
         * Razorpay sends paise.
         */
        long expectedAmountInPaise = payment.getAmount().multiply(BigDecimal.valueOf(100)).longValueExact();

        if (razorpayAmount == null || razorpayAmount != expectedAmountInPaise) {
            throw new IllegalArgumentException("Payment amount does not match");
        }

        /*
         * Everything is valid.
         */
        payment.setGatewayPaymentId(razorpayPaymentId);

        payment.setGatewayEventId(eventId);

        payment.setStatus(PaymentStatus.PAID);

        Order order = payment.getOrder();

        if (order.getStatus() == OrderStatus.CREATED) {

            order.setStatus(OrderStatus.CONFIRMED);

            orderRepository.save(order);
        }

        paymentRepository.save(payment);
    }

    private void handlePaymentFailed(JSONObject webhook, String eventId) {
        JSONObject paymentEntity = webhook.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");

        String razorpayPaymentId = paymentEntity.getString("id");

        String razorpayOrderId = paymentEntity.getString("order_id");

        Payment payment = paymentRepository.findByGatewayOrderId(razorpayOrderId)
                        .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        if (eventId != null && paymentRepository.findByGatewayEventId(eventId).isPresent()) {
            return;
        }

        /*
         * Never change an already successful payment
         * back to FAILED.
         */
        if (payment.getStatus() == PaymentStatus.PAID) {
            return;
        }

        payment.setGatewayPaymentId(razorpayPaymentId);

        payment.setGatewayEventId(eventId);

        payment.setStatus(PaymentStatus.FAILED);

        paymentRepository.save(payment);
    }
}