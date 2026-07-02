package com.example.store_simulator.item;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * This is a repository that handles the item operations.
 * It is used to find items by name.
 */
public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findByNameContainingIgnoreCase(String name);
}
