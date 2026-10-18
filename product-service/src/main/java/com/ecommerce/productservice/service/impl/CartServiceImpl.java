package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.dto.request.AddToCartRequest;
import com.ecommerce.productservice.dto.request.UpdateCartItemRequest;
import com.ecommerce.productservice.dto.response.CartItemResponse;
import com.ecommerce.productservice.dto.response.CartResponse;
import com.ecommerce.productservice.entity.Cart;
import com.ecommerce.productservice.entity.CartItem;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.entity.User;
import com.ecommerce.productservice.exception.ProductNotFoundException;
import com.ecommerce.productservice.exception.ResourceNotFoundException;
import com.ecommerce.productservice.mapper.CartMapper;
import com.ecommerce.productservice.repository.CartItemRepository;
import com.ecommerce.productservice.repository.CartRepository;
import com.ecommerce.productservice.repository.ProductRepository;
import com.ecommerce.productservice.repository.UserRepository;
import com.ecommerce.productservice.service.CartService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartMapper cartMapper;

    public CartServiceImpl(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CartMapper cartMapper
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.cartMapper = cartMapper;
    }

    @Override
    public void addItem(String email, AddToCartRequest request) {

        User user = userRepository.findByEmail(email).orElseThrow(() ->
                new UsernameNotFoundException("User not found"));

        Cart cart = cartRepository.findByUserEmail(email).orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });

        Product product = productRepository.findById(request.getProductId()).orElseThrow(() ->
                new ProductNotFoundException("Product not found with id: " + request.getProductId()));

        Optional<CartItem> existingCartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId());

        if (existingCartItem.isPresent()) {
            CartItem cartItem = existingCartItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + request.getQuantity());
            cartItemRepository.save(cartItem);
        } else {
            CartItem newCartItem = new CartItem();
            newCartItem.setCart(cart);
            newCartItem.setProduct(product);
            newCartItem.setQuantity(request.getQuantity());
            cartItemRepository.save(newCartItem);
//            currently, we didn't use helper methods, we can use helper method as well to addItem & removeItem like below
//            CartItem cartItem = new CartItem();
//            cartItem.setProduct(product);
//            cartItem.setQuantity(request.getQuantity());
//            cart.addItem(cartItem);
//            cartItemRepository.save(cartItem);
        }
    }

    @Override
    public CartResponse getCart(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(()-> new UsernameNotFoundException("User not found"));
        Cart cart = cartRepository.findByUserEmail(email).orElseGet(() -> {
            Cart newcart = new Cart();
            newcart.setUser(user);
            return cartRepository.save(newcart);
        });

        List<CartItemResponse> items = cart.getCartItems().stream().map(cartMapper::toCartItemResponse).toList();
        BigDecimal totalAmount = items.stream().map(CartItemResponse::getSubtotal).reduce(BigDecimal.ZERO, BigDecimal::add);

        return cartMapper.toCartResponse(cart, items, totalAmount);
    }

    @Override
    public void updateItemQuantity(String email, Long productId, UpdateCartItemRequest request) {
        Cart cart = cartRepository.findByUserEmail(email).orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId).orElseThrow(() -> new ResourceNotFoundException("Product is not present in your cart"));
        cartItem.setQuantity(request.getQuantity());
        cartItemRepository.save(cartItem);
    }

    @Override
    public void removeItem(String email, Long productId) {
        Cart cart = cartRepository.findByUserEmail(email).orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        CartItem cartItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId).orElseThrow(() -> new ResourceNotFoundException("Product is not present in your cart"));
        cartItemRepository.delete(cartItem);
    }

    @Override
    public void clearCart(String email) {
        Cart cart = cartRepository.findByUserEmail(email).orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        cart.getCartItems().clear();
    }
}