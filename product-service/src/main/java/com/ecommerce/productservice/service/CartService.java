package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.request.AddToCartRequest;
import com.ecommerce.productservice.dto.request.UpdateCartItemRequest;
import com.ecommerce.productservice.dto.response.CartResponse;
import com.ecommerce.productservice.repository.CartRepository;

public interface CartService {
    void addItem(String email, AddToCartRequest request);
    CartResponse getCart(String email);
    void updateItemQuantity(String email, Long productId, UpdateCartItemRequest request);
    void removeItem(String email, Long productId);
    void clearCart(String email);
}
