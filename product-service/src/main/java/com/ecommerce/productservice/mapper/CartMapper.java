package com.ecommerce.productservice.mapper;

import com.ecommerce.productservice.dto.response.CartItemResponse;
import com.ecommerce.productservice.dto.response.CartResponse;
import com.ecommerce.productservice.entity.Cart;
import com.ecommerce.productservice.entity.CartItem;
import com.ecommerce.productservice.entity.Product;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class CartMapper {
    public CartItemResponse toCartItemResponse(CartItem cartItem) {
        Product product = cartItem.getProduct();

        BigDecimal subtotal = product.getPrice()
                .multiply(BigDecimal.valueOf(cartItem.getQuantity()));

        CartItemResponse response = new CartItemResponse();

        response.setProductId(product.getId());
        response.setProductName(product.getName());
        response.setPrice(product.getPrice());
        response.setQuantity(cartItem.getQuantity());
        response.setSubtotal(subtotal);

        return response;
    }

    public CartResponse toCartResponse(Cart cart, List<CartItemResponse> items, BigDecimal totalAmount) {
        CartResponse response = new CartResponse();
        response.setCartId(cart.getId());
        response.setItems(items);
        response.setTotalAmount(totalAmount);
        return response;
    }
}
