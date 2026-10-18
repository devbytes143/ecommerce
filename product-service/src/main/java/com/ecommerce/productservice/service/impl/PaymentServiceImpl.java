package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.dto.request.VerifyPaymentRequest;
import com.ecommerce.productservice.dto.response.PaymentResponse;
import com.ecommerce.productservice.entity.Order;
import com.ecommerce.productservice.entity.Payment;
import com.ecommerce.productservice.enums.OrderStatus;
import com.ecommerce.productservice.enums.PaymentStatus;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.mapper.PaymentMapper;
import com.ecommerce.productservice.repository.OrderRepository;
import com.ecommerce.productservice.repository.PaymentRepository;
import com.ecommerce.productservice.service.PaymentService;
import com.ecommerce.productservice.service.RazorpayService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final PaymentMapper paymentMapper;
    private final RazorpayService razorpayService;

    public PaymentServiceImpl(PaymentRepository paymentRepository, OrderRepository orderRepository,
            PaymentMapper paymentMapper, RazorpayService razorpayService) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.paymentMapper = paymentMapper;
        this.razorpayService = razorpayService;
    }

    @Override
    public PaymentResponse verifyPayment(String email, VerifyPaymentRequest request) {
        // 1. Find the payment using Razorpay's order ID.
        Payment payment = paymentRepository.findByGatewayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        Order order = payment.getOrder();

        // 2. Ensure this payment belongs to the logged-in user.
        if (!order.getUser().getEmail().equals(email)) {
            throw new ResourceNotFoundException("Payment not found");
        }

        // 3. Handle repeated verification safely.
        if (payment.getStatus() == PaymentStatus.PAID) {
            if (!request.getRazorpayPaymentId().equals(payment.getGatewayPaymentId())) {
                throw new IllegalArgumentException("Payment has already been completed with another payment ID");
            }

            // The webhook may have marked the payment PAID before
            // the frontend verification request reached the backend.
            // We still verify the Razorpay Checkout signature before
            // storing it.
            boolean validSignature = razorpayService.verifyPaymentSignature(request.getRazorpayOrderId(), request.getRazorpayPaymentId(), request.getRazorpaySignature());

            if (!validSignature) {
                throw new IllegalArgumentException("Payment verification failed");
            }

            // Webhook may have completed the payment first,
            // so save the Checkout signature now.
            if (payment.getGatewaySignature() == null) {
                payment.setGatewaySignature(request.getRazorpaySignature());
                paymentRepository.save(payment);
            }

            return paymentMapper.toResponse(payment);
        }

        // 4. Don't accept payment for a cancelled or otherwise
        //    non-pending order.
        if (order.getStatus() != OrderStatus.CREATED || payment.getStatus() == PaymentStatus.REFUNDED) {
            throw new IllegalArgumentException("This order is not eligible for payment verification");
        }

        // 5. Verify the signature using the backend's Razorpay secret.
        boolean validSignature = razorpayService.verifyPaymentSignature(request.getRazorpayOrderId(), request.getRazorpayPaymentId(), request.getRazorpaySignature());

        if (!validSignature) {
            // Don't save FAILED here. A bad verification request
            // doesn't prove that the actual gateway payment failed.
            throw new IllegalArgumentException("Payment verification failed");
        }

        com.razorpay.Payment razorpayPayment = razorpayService.fetchPayment(request.getRazorpayPaymentId());

        String razorpayOrderId = razorpayPayment.get("order_id");

        String razorpayStatus = razorpayPayment.get("status");

        String razorpayCurrency = razorpayPayment.get("currency");

        Integer razorpayAmount = razorpayPayment.get("amount");

        if (!request.getRazorpayOrderId().equals(razorpayOrderId)) {
            throw new IllegalArgumentException("Payment does not belong to this Razorpay order");
        }

        if (!"captured".equalsIgnoreCase(razorpayStatus)) {
            throw new IllegalArgumentException("Payment has not been captured");
        }

        if (!"INR".equalsIgnoreCase(razorpayCurrency)) {
            throw new IllegalArgumentException(
                    "Invalid payment currency"
            );
        }

        long expectedAmountInPaise = payment.getAmount().multiply(BigDecimal.valueOf(100)).longValueExact();

        if (razorpayAmount == null || razorpayAmount != expectedAmountInPaise) {
            throw new IllegalArgumentException("Payment amount does not match the order amount");
        }

        // 6. Save the verified payment details.
        payment.setGatewayPaymentId(request.getRazorpayPaymentId());

        payment.setGatewaySignature(request.getRazorpaySignature());

        payment.setStatus(PaymentStatus.PAID);

        // 7. Confirm the order only after signature verification.
        order.setStatus(OrderStatus.CONFIRMED);

        orderRepository.save(order);

        Payment savedPayment = paymentRepository.save(payment);

        // 8. Return the updated payment.
        return paymentMapper.toResponse(savedPayment);
    }
}