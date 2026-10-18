package com.ecommerce.productservice.mapper;

import com.ecommerce.productservice.dto.response.PaymentResponse;
import com.ecommerce.productservice.entity.Payment;
import org.springframework.stereotype.Component;

@Component
public class PaymentMapper {

    public PaymentResponse toResponse(Payment payment) {

        PaymentResponse response = new PaymentResponse();

        response.setPaymentId(payment.getId());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setCurrency(payment.getCurrency());
        response.setAmount(payment.getAmount());
        response.setStatus(payment.getStatus());
        response.setGateway(payment.getGateway());
        response.setGatewayOrderId(payment.getGatewayOrderId());
        response.setGatewayPaymentId(payment.getGatewayPaymentId());

        return response;
    }
}