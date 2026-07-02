package com.example.store_simulator.cart;

import java.math.BigDecimal;

public record CartLineResponse(
        Long itemId,
        String itemName,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal lineTotal) {

    public static CartLineResponse from(CartItem cartItem) {
        return new CartLineResponse(
                cartItem.getItem().getId(),
                cartItem.getItem().getName(),
                cartItem.getItem().getPrice(),
                cartItem.getQuantity(),
                cartItem.lineTotal());
    }
}
