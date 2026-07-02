const statusEl = document.getElementById("status");
const cartBodyEl = document.getElementById("cart-table-body");
const cartTotalEl = document.getElementById("cart-total");
const cartItemSelectEl = document.getElementById("cart-item-id");
const cartQuantityEl = document.getElementById("cart-quantity");
let activeCartId = null;

function renderCart(cart) {
    if (!cart || !cart.items.length) {
        cartBodyEl.innerHTML = "<tr><td colspan='5'>Cart is empty.</td></tr>";
        cartTotalEl.textContent = "Total: $0.00";
        return;
    }

    cartBodyEl.innerHTML = cart.items
        .map((line) => `
        <tr>
            <td>${line.itemName}</td>
            <td>$${money(line.unitPrice)}</td>
            <td>${line.quantity}</td>
            <td>$${money(line.lineTotal)}</td>
            <td><button data-remove-item-id="${line.itemId}" type="button">Remove</button></td>
        </tr>
    `)
        .join("");

    cartTotalEl.textContent = `Total: $${money(cart.total)}`;
}

async function refreshItemsForDropdown() {
    const items = await api("/api/items");
    if (!items.length) {
        cartItemSelectEl.innerHTML = "<option value=''>No items</option>";
        return;
    }

    cartItemSelectEl.innerHTML = items
        .map((item) => `<option value="${item.id}">${item.name} ($${money(item.price)})</option>`)
        .join("");
}

async function loadCart(cartId) {
    const cart = await api(`/api/carts/${cartId}`);
    renderCart(cart);
    setActiveCartId(cartId);
    activeCartId = cartId;
    setStatus(statusEl, "Cart loaded.");
}

document.getElementById("create-cart").addEventListener("click", async () => {
    try {
        const newCart = await api("/api/carts", { method: "POST" });
        await loadCart(newCart.cartId);
        setStatus(statusEl, "Started a new cart.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

document.getElementById("add-to-cart-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
        if (!activeCartId) {
            activeCartId = await ensureActiveCartId();
        }

        await api(`/api/carts/${activeCartId}/items`, {
            method: "POST",
            body: JSON.stringify({
                itemId: Number(cartItemSelectEl.value),
                quantity: Number(cartQuantityEl.value)
            })
        });

        await loadCart(activeCartId);
        setStatus(statusEl, "Item added to cart.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

document.getElementById("refresh-cart").addEventListener("click", async () => {
    try {
        if (!activeCartId) {
            activeCartId = await ensureActiveCartId();
        }
        await loadCart(activeCartId);
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

cartBodyEl.addEventListener("click", async (event) => {
    const removeId = event.target.getAttribute("data-remove-item-id");
    if (!removeId) {
        return;
    }

    try {
        if (!activeCartId) {
            activeCartId = await ensureActiveCartId();
        }

        await api(`/api/carts/${activeCartId}/items/${removeId}`, { method: "DELETE" });
        await loadCart(activeCartId);
        setStatus(statusEl, "Item removed from cart.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

async function bootstrap() {
    try {
        await refreshItemsForDropdown();
        activeCartId = await ensureActiveCartId();
        await loadCart(activeCartId);
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
}

bootstrap();
