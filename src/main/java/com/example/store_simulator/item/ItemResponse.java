package com.example.store_simulator.item;

import java.math.BigDecimal;

/**
 * This class is used to convert items into item responses then store the item data in the database.
 */
public record ItemResponse(Long id, String name, BigDecimal price) {

    public static ItemResponse from(Item item) {
        return new ItemResponse(item.getId(), item.getName(), item.getPrice());
    }
}
