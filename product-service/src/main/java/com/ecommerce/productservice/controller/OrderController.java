package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.request.CheckoutRequest;
import com.ecommerce.productservice.dto.request.UpdateOrderStatusRequest;
import com.ecommerce.productservice.dto.response.OrderResponse;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.enums.OrderStatus;
import com.ecommerce.productservice.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<OrderResponse> checkout(Authentication authentication, @Valid @RequestBody CheckoutRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.checkout(authentication.getName(), request));
    }

//    @GetMapping
//    public ResponseEntity<List<OrderResponse>> getOrders(Authentication authentication) {
//        return ResponseEntity.ok(orderService.getOrders(authentication.getName()));
//    }

    @GetMapping
    public ResponseEntity<PageResponse<OrderResponse>> getOrders(Authentication authentication, @PageableDefault(page = 0,size = 5,sort = "createdAt",direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(orderService.getOrders(authentication.getName(), pageable));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderById(Authentication authentication, @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(authentication.getName(), orderId));
    }

    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(Authentication authentication, @PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.cancelOrder(authentication.getName(), orderId));
    }

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(@PathVariable Long orderId, @Valid @RequestBody UpdateOrderStatusRequest request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId,request.getStatus()));
    }

    @GetMapping("/admin")
    public ResponseEntity<PageResponse<OrderResponse>> getAllOrders(@RequestParam(required = false) String email, @RequestParam(required = false) OrderStatus status, @PageableDefault(page = 0,size = 5,sort = "createdAt",direction = Sort.Direction.DESC)Pageable pageable) {
        return ResponseEntity.ok(orderService.getAllOrders(email, status, pageable));
    }

    @GetMapping("/admin/{orderId}")
    public ResponseEntity<OrderResponse> getAdminOrderById(
            @PathVariable Long orderId) {

        return ResponseEntity.ok(
                orderService.getAdminOrderById(orderId)
        );
    }
}
