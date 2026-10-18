package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.request.AddToCartRequest;
import com.ecommerce.productservice.dto.request.UpdateCartItemRequest;
import com.ecommerce.productservice.dto.response.CartResponse;
import com.ecommerce.productservice.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {
    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/items")
    public ResponseEntity<Void> addItem(Authentication authentication, @Valid @RequestBody AddToCartRequest request) {
        cartService.addItem(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping
    public ResponseEntity<CartResponse> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(authentication.getName()));
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<Void> updateItemQuantity(Authentication authentication, @PathVariable Long productId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        cartService.updateItemQuantity(authentication.getName(), productId, request);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> removeItem(Authentication authentication, @PathVariable Long productId) {
        cartService.removeItem(authentication.getName(), productId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(Authentication authentication) {
        cartService.clearCart(authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
