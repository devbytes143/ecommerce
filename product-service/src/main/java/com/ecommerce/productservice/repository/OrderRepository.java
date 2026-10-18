package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.Order;
import com.ecommerce.productservice.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
//    List<Order> findByUserEmail(String email);
    Page<Order> findByUserEmail(String email, Pageable pageable);
    Optional<Order> findByIdAndUserEmail(Long id, String email);
    Page<Order> findByStatus(OrderStatus status, Pageable pageable);
    Page<Order> findByUserEmailAndStatus(String email, OrderStatus status, Pageable pageable);
}
