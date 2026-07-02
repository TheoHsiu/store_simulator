package com.example.store_simulator.item;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

@Service
/**
 * This class handles item operations.
 * It can list items based on the search term.
 */
public class ItemService {
    private final ItemRepository itemRepository;

    public ItemService(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    public List<ItemResponse> listItems(String search) {
        List<Item> items;
        if (search == null || search.isBlank()) {
            items = itemRepository.findAll();
        } else {
            items = itemRepository.findByNameContainingIgnoreCase(search.trim());
        }

        return items.stream()
                .map(ItemResponse::from)
                .toList();
    }

    @Bean
    /* This method is used to seed the groceries from the CSV file groceries.csv in the resources folder.
    * It is used to seed the groceries from the CSV file.
    * @return The command line runner.
    */
    CommandLineRunner seedGroceries() {
        return args -> {
            List<Item> seededItems = groceriesFromCsv();
            if (itemRepository.count() == 0) {
                itemRepository.saveAll(seededItems);
            }
        };
    }

    private List<Item> groceriesFromCsv() {
        ClassPathResource resource = new ClassPathResource("data/groceries.csv");
        List<Item> groceries = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean headerChecked = false;
            while ((line = reader.readLine()) != null) {
                String trimmedLine = line.trim();
                if (trimmedLine.isEmpty() || trimmedLine.startsWith("#")) {
                    continue;
                }
                if (!headerChecked) {
                    headerChecked = true;
                    if ("name,price".equalsIgnoreCase(trimmedLine)) {
                        continue;
                    }
                }

                String[] columns = trimmedLine.split(",", 2);
                if (columns.length != 2) {
                    throw new IllegalStateException("Invalid grocery CSV row: " + line);
                }

                groceries.add(grocery(columns[0].trim(), columns[1].trim()));
            }
        } catch (IOException exception) {
            throw new IllegalStateException("Failed to read data/groceries.csv", exception);
        }

        if (groceries.isEmpty()) {
            throw new IllegalStateException("No grocery items found in data/groceries.csv");
        }

        return groceries;
    }

    private Item grocery(String name, String price) {
        Item item = new Item();
        item.setName(name);
        item.setPrice(new BigDecimal(price));
        return item;
    }
}
