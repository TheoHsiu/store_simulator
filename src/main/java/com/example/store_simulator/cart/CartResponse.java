package com.example.store_simulator.cart;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(Long cartId, List<CartLineResponse> items, BigDecimal total) {

    public static CartResponse from(Cart cart) {
        List<CartLineResponse> lines = cart.getCartItems().stream()
                .map(CartLineResponse::from)
                .toList();

        return new CartResponse(cart.getId(), lines, cart.calculateTotal());
    }
}
