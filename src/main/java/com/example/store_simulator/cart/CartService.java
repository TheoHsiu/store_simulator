package com.example.store_simulator.cart;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.store_simulator.item.Item;
import com.example.store_simulator.item.ItemRepository;

@Service
/**
 * This class handles the cart operations.
 * It is used to create a cart, get a cart, add an item to a cart, and remove an item from a cart.
 */
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ItemRepository itemRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ItemRepository itemRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.itemRepository = itemRepository;
    }

    @Transactional
    public CartResponse createCart() {
        Cart saved = cartRepository.save(new Cart());
        return CartResponse.from(saved);
    }

    @Transactional
    /**
     * @param cartId The id of the cart to add the item to.
     * @param request The request containing the item id and quantity.
     * @return The cart response.
     */
    public CartResponse addItem(Long cartId, AddItemToCartRequest request) {
        Cart cart = getCartById(cartId);
        Item item = itemRepository.findById(request.itemId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));

        cartItemRepository.findByCartIdAndItemId(cartId, item.getId())
                .ifPresentOrElse(
                        existing -> existing.setQuantity(existing.getQuantity() + request.quantity()),
                        () -> cart.addItem(new CartItem(item, request.quantity())));

        return CartResponse.from(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse getCart(Long cartId) {
        return CartResponse.from(getCartById(cartId));
    }

    @Transactional
    public CartResponse removeItem(Long cartId, Long itemId) {
        Cart cart = getCartById(cartId);
        CartItem cartItem = cartItemRepository.findByCartIdAndItemId(cartId, itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found in cart"));

        cart.removeItem(cartItem);
        return CartResponse.from(cartRepository.save(cart));
    }

    private Cart getCartById(Long cartId) {
        return cartRepository.findById(cartId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cart not found"));
    }
}
