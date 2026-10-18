package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.request.CheckoutRequest;
import com.ecommerce.productservice.dto.response.OrderResponse;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.enums.OrderStatus;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {
    OrderResponse checkout(String email, CheckoutRequest request);

    //    List<OrderResponse> getOrders(String email);
    PageResponse<OrderResponse> getOrders(String email, Pageable pageable);

    OrderResponse getOrderById(String email, Long orderId);

    OrderResponse cancelOrder(String email, Long orderId);

    OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus);

    PageResponse<OrderResponse> getAllOrders(String email, OrderStatus status, Pageable pageable);

    OrderResponse getAdminOrderById(Long orderId);
}