package com.ecommerce.productservice.entity;

import com.ecommerce.productservice.enums.OrderStatus;
import com.ecommerce.productservice.enums.PaymentMethod;
import com.ecommerce.productservice.enums.PaymentStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private OrderStatus status;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> orderItems = new ArrayList<>();

    @NotNull(message = "Total Amount is required")
    @Positive(message = "Total Amount must be greater than 0")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @NotBlank
    @Column(name = "shipping_full_name", nullable = false, length = 100)
    private String shippingFullName;

    @NotBlank
    @Column(name = "shipping_mobile_number", nullable = false, length = 15)
    private String shippingMobileNumber;

    @NotBlank
    @Column(name = "shipping_address", nullable = false, length = 200)
    private String shippingAddress;

    @NotBlank
    @Column(name = "shipping_city", nullable = false, length = 100)
    private String shippingCity;

    @NotBlank
    @Column(name = "shipping_state", nullable = false, length = 100)
    private String shippingState;

    @NotBlank
    @Column(name = "shipping_pincode", nullable = false, length = 6)
    private String shippingPincode;

    @OneToOne(mappedBy = "order", fetch = FetchType.LAZY)
    private Payment payment;

    public Order() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public List<OrderItem> getOrderItems() {
        return orderItems;
    }

    public void setOrderItems(List<OrderItem> orderItems) {
        this.orderItems = orderItems;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getShippingFullName() {
        return shippingFullName;
    }

    public void setShippingFullName(String shippingFullName) {
        this.shippingFullName = shippingFullName;
    }

    public String getShippingMobileNumber() {
        return shippingMobileNumber;
    }

    public void setShippingMobileNumber(String shippingMobileNumber) {
        this.shippingMobileNumber = shippingMobileNumber;
    }

    public String getShippingAddress() {
        return shippingAddress;
    }

    public void setShippingAddress(String shippingAddress) {
        this.shippingAddress = shippingAddress;
    }

    public String getShippingCity() {
        return shippingCity;
    }

    public void setShippingCity(String shippingCity) {
        this.shippingCity = shippingCity;
    }

    public String getShippingState() {
        return shippingState;
    }

    public void setShippingState(String shippingState) {
        this.shippingState = shippingState;
    }

    public String getShippingPincode() {
        return shippingPincode;
    }

    public void setShippingPincode(String shippingPincode) {
        this.shippingPincode = shippingPincode;
    }

    public Payment getPayment() {
        return payment;
    }

    public void setPayment(Payment payment) {
        this.payment = payment;
    }

    public void addOrderItem(OrderItem orderItem) {
        orderItems.add(orderItem);
        orderItem.setOrder(this);
    }

//    public void removeOrderItem(OrderItem orderItem) {
//        orderItems.remove(orderItem);
//        orderItem.setOrder(null);
//    }
}