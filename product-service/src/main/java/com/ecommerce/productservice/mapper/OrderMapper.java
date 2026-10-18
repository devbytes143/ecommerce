package com.ecommerce.productservice.mapper;

import com.ecommerce.productservice.dto.response.OrderItemResponse;
import com.ecommerce.productservice.dto.response.OrderResponse;
import com.ecommerce.productservice.dto.response.ShippingAddressResponse;
import com.ecommerce.productservice.entity.Order;
import com.ecommerce.productservice.entity.OrderItem;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    private final PaymentMapper paymentMapper;

    public OrderMapper(PaymentMapper paymentMapper) {
        this.paymentMapper = paymentMapper;
    }

    public OrderItemResponse toOrderItemResponse(OrderItem orderItem) {

        OrderItemResponse response = new OrderItemResponse();

        response.setProductId(orderItem.getProduct().getId());
        response.setProductName(orderItem.getProductName());
        response.setUnitPrice(orderItem.getOriginalUnitPrice());
        response.setQuantity(orderItem.getQuantity());
        response.setSubtotal(orderItem.getSubtotal());

        return response;
    }

    public OrderResponse toOrderResponse(Order order) {

        OrderResponse response = new OrderResponse();

        response.setOrderId(order.getId());
        response.setStatus(order.getStatus());
        response.setItems(order.getOrderItems().stream().map(this::toOrderItemResponse).toList());
        response.setTotalAmount(order.getTotalAmount());
        response.setShippingAddress(toShippingAddressResponse(order));
        response.setPayment(paymentMapper.toResponse(order.getPayment()));
        response.setCreatedAt(order.getCreatedAt());

        return response;
    }

    public ShippingAddressResponse toShippingAddressResponse(Order order) {

        ShippingAddressResponse response = new ShippingAddressResponse();

        response.setFullName(order.getShippingFullName());
        response.setMobileNumber(order.getShippingMobileNumber());
        response.setAddress(order.getShippingAddress());
        response.setCity(order.getShippingCity());
        response.setState(order.getShippingState());
        response.setPincode(order.getShippingPincode());

        return response;
    }
}
