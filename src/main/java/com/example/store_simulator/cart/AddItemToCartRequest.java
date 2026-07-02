package com.example.store_simulator.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
//This is a record that is used to add an item to a cart. It is used to validate the request parameters.
public record AddItemToCartRequest(
        @NotNull Long itemId,
        @Min(1) int quantity) {
}
