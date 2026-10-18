package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.dto.request.CheckoutRequest;
import com.ecommerce.productservice.dto.request.ShippingAddressRequest;
import com.ecommerce.productservice.dto.response.OrderResponse;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.entity.*;
import com.ecommerce.productservice.enums.OrderStatus;
import com.ecommerce.productservice.enums.PaymentMethod;
import com.ecommerce.productservice.enums.PaymentStatus;
import com.ecommerce.productservice.exception.EmptyCartException;
import com.ecommerce.productservice.exception.InvalidOrderStatusException;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.mapper.OrderMapper;
import com.ecommerce.productservice.repository.CartRepository;
import com.ecommerce.productservice.repository.OrderRepository;
import com.ecommerce.productservice.repository.PaymentRepository;
import com.ecommerce.productservice.repository.UserRepository;
import com.ecommerce.productservice.service.OrderService;
import com.ecommerce.productservice.service.RazorpayService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    private final PaymentRepository paymentRepository;
    private final RazorpayService razorpayService;

    public OrderServiceImpl(OrderRepository orderRepository, CartRepository cartRepository, UserRepository userRepository, OrderMapper orderMapper, PaymentRepository paymentRepository, RazorpayService razorpayService) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;

        this.paymentRepository = paymentRepository;
        this.razorpayService = razorpayService;
    }

    @Override
    public OrderResponse checkout(String email, CheckoutRequest request) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Cart cart = cartRepository.findByUserEmail(email).orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        if (cart.getCartItems().isEmpty()) {
            throw new EmptyCartException("Can't checkout with an empty cart");
        }

        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.CREATED);
//        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getCartItems()) {
            BigDecimal unitPrice = cartItem.getProduct().getPrice();
            BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            OrderItem orderItem = new OrderItem();
//            orderItem.setOrder(order); // this is not required if an helper method is being used
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setProductName(cartItem.getProduct().getName());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setOriginalUnitPrice(unitPrice);
            orderItem.setSubtotal(subtotal);
//            orderItems.add(orderItem);
            order.addOrderItem(orderItem);
            totalAmount = totalAmount.add(subtotal);
        }
//        order.setOrderItems(orderItems);
        order.setTotalAmount(totalAmount);

        ShippingAddressRequest shippingAddressRequest = request.getShippingAddress();
        order.setShippingFullName(shippingAddressRequest.getFullName());
        order.setShippingMobileNumber(shippingAddressRequest.getMobileNumber());
        order.setShippingAddress(shippingAddressRequest.getAddress());
        order.setShippingCity(shippingAddressRequest.getCity());
        order.setShippingState(shippingAddressRequest.getState());
        order.setShippingPincode(shippingAddressRequest.getPincode());

//        Payment payment = new Payment();
//        payment.setOrder(order);
//        payment.setPaymentMethod(request.getPaymentMethod());
//        payment.setCurrency("INR");
//        payment.setAmount(totalAmount);
//        payment.setStatus(PaymentStatus.PENDING);
//        payment.setGateway(request.getPaymentMethod() == PaymentMethod.ONLINE ? "RAZORPAY" : "NONE");
//        Order savedOrder = orderRepository.save(order);
//        payment.setOrder(savedOrder);
//        if (request.getPaymentMethod() == PaymentMethod.ONLINE) {
//            com.razorpay.Order razorpayOrder = razorpayService.createOrder(totalAmount, "order_" + savedOrder.getId());
//            payment.setGatewayOrderId(razorpayOrder.get("id"));
//        }
//        savedOrder.setPayment(payment);
//        paymentRepository.save(payment);
//        cart.getCartItems().clear();
//        return orderMapper.toOrderResponse(savedOrder);

        // Create the payment record.
        Payment payment = new Payment();
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setCurrency("INR");
        payment.setAmount(totalAmount);
        payment.setStatus(PaymentStatus.PENDING);

        // ONLINE → Razorpay
        if (request.getPaymentMethod() == PaymentMethod.ONLINE) {

            payment.setGateway("RAZORPAY");

            Order savedOrder = orderRepository.save(order);

            payment.setOrder(savedOrder);

            com.razorpay.Order razorpayOrder = razorpayService.createOrder(totalAmount, "order_" + savedOrder.getId());

            payment.setGatewayOrderId(razorpayOrder.get("id"));

            savedOrder.setPayment(payment);
            paymentRepository.save(payment);

            cart.getCartItems().clear();

            return orderMapper.toOrderResponse(savedOrder);
        }

        // COD → No payment gateway
        if (request.getPaymentMethod() == PaymentMethod.COD) {

            payment.setGateway("NONE");

            // COD orders can be confirmed immediately.
            order.setStatus(OrderStatus.CONFIRMED);

            Order savedOrder = orderRepository.save(order);

            payment.setOrder(savedOrder);

            savedOrder.setPayment(payment);
            paymentRepository.save(payment);

            cart.getCartItems().clear();

            return orderMapper.toOrderResponse(savedOrder);
        }

        throw new IllegalArgumentException("Unsupported payment method");
    }

//    @Override
//    public List<OrderResponse> getOrders(String email) {
//        List<Order> orders = orderRepository.findByUserEmail(email);
//        return orders.stream().map(orderMapper::toOrderResponse).toList();
//    }
    @Override
    public PageResponse<OrderResponse> getOrders(String email, Pageable pageable) {
        Page<Order> orderPage = orderRepository.findByUserEmail(email, pageable);
        Page<OrderResponse> responsePage = orderPage.map(orderMapper::toOrderResponse);
        return PageResponse.from(responsePage);
    }

    @Override
    public OrderResponse getOrderById(String email, Long orderId) {
        Order order = orderRepository.findByIdAndUserEmail(orderId, email)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        return orderMapper.toOrderResponse(order);
//        List<Order> orders = orderRepository.findByUserEmail(email);
//        for(Order order : orders) {
//            if(order.getId().equals(orderId)) {
//                return orderMapper.toOrderResponse(order);
//            }
//        }
//        throw new ResourceNotFoundException("Order not found.");
    }

    @Override
    public OrderResponse cancelOrder(String email, Long orderId) {
        Order order = orderRepository.findByIdAndUserEmail(orderId, email)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
//        if(order.getStatus() == OrderStatus.CANCELLED) {
//            throw new IllegalStateException("Order was already cancelled.");
//        }
        if(order.getStatus() != OrderStatus.CREATED) {
//            throw new IllegalStateException("Order cannot be cancelled in its current status: " + order.getStatus());
            throw new InvalidOrderStatusException("Order cannot be cancelled in its current status: " + order.getStatus());
        }
        order.setStatus(OrderStatus.CANCELLED);
        Order savedOrder = orderRepository.save(order);
        return orderMapper.toOrderResponse(savedOrder);
//        List<Order> orders = orderRepository.findByUserEmail(email);
//        for(Order order : orders) {
//            if(order.getId().equals(orderId)) {
//                if(order.getStatus() == OrderStatus.CANCELLED) {
//                    throw new IllegalStateException("Order is already cancelled.");
//                }
//                order.setStatus(OrderStatus.CANCELLED);
//                Order savedOrder = orderRepository.save(order);
//                return orderMapper.toOrderResponse(savedOrder);
//            }
//        }
//        throw new ResourceNotFoundException("Order not found.");
    }

    @Override
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        OrderStatus currentStatus = order.getStatus();
        if(!isValidStatusTransition(currentStatus, newStatus)) {
//            throw new IllegalStateException("Invalid order status transition: "+ currentStatus +" -> "+ newStatus);
            throw new InvalidOrderStatusException("Invalid order status transition: "+ currentStatus +" -> "+ newStatus);
        }
        order.setStatus(newStatus);
        Order savedOrder = orderRepository.save(order);
        return orderMapper.toOrderResponse(savedOrder);
    }

    private boolean isValidStatusTransition(
            OrderStatus currentStatus,
            OrderStatus newStatus) {

        return switch (currentStatus) {
            case CREATED -> newStatus == OrderStatus.CONFIRMED || newStatus == OrderStatus.CANCELLED;
            case CONFIRMED -> newStatus == OrderStatus.SHIPPED;
            case SHIPPED -> newStatus == OrderStatus.DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }

    @Override
    public PageResponse<OrderResponse> getAllOrders(String email, OrderStatus status, Pageable pageable) {
        Page<Order> orderPage;
        if(email == null && status == null) {
            orderPage = orderRepository.findAll(pageable);
        }
        else if(status == null) {
            orderPage = orderRepository.findByUserEmail(email,pageable);
        }
        else if(email == null) {
            orderPage = orderRepository.findByStatus(status,pageable);
        }
        else {
            orderPage = orderRepository.findByUserEmailAndStatus(email, status, pageable);
        }
        Page<OrderResponse> responsePage = orderPage.map(orderMapper::toOrderResponse);
        return PageResponse.from(responsePage);
    }

    @Override
    public OrderResponse getAdminOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found.")
                );

        return orderMapper.toOrderResponse(order);
    }
}