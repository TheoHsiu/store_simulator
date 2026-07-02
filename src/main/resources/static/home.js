const statusEl = document.getElementById("status");
const toastEl = document.getElementById("toast");
const itemsBodyEl = document.getElementById("items-table-body");
const searchTermEl = document.getElementById("search-term");
let toastTimeoutId = null;

function renderItems(items) {
    if (!items.length) {
        itemsBodyEl.innerHTML = "<tr><td colspan='4'>No matching groceries found.</td></tr>";
        return;
    }

    itemsBodyEl.innerHTML = items
        .map((item) => `
        <tr>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>$${money(item.price)}</td>
            <td class="inline-controls">
                <select data-quantity-select aria-label="Quantity for ${item.name}">
                    <option value="1" selected>1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                </select>
                <button data-add-item-id="${item.id}" data-item-name="${item.name}" type="button">Add to Cart</button>
            </td>
        </tr>
    `)
        .join("");
}

async function refreshItems(search = "") {
    const trimmedSearch = search.trim();
    const query = trimmedSearch ? `?search=${encodeURIComponent(trimmedSearch)}` : "";
    const items = await api(`/api/items${query}`);
    renderItems(items);
}

function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("visible");

    if (toastTimeoutId) {
        clearTimeout(toastTimeoutId);
    }

    toastTimeoutId = setTimeout(() => {
        toastEl.classList.remove("visible");
    }, 1800);
}

document.getElementById("search-items-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
        await refreshItems(searchTermEl.value);
        setStatus(statusEl, "Search applied.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

document.getElementById("clear-search").addEventListener("click", async () => {
    try {
        searchTermEl.value = "";
        await refreshItems();
        setStatus(statusEl, "Showing all groceries.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

document.getElementById("refresh-items").addEventListener("click", async () => {
    try {
        await refreshItems(searchTermEl.value);
        setStatus(statusEl, "Groceries refreshed.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});
// listens to when the user clicks on the add to cart button.
itemsBodyEl.addEventListener("click", async (event) => {
    const addId = event.target.getAttribute("data-add-item-id");
    if (!addId) {
        return;
    }
    
    try {
        const row = event.target.closest("tr");
        const quantitySelect = row ? row.querySelector("[data-quantity-select]") : null;
        const quantity = Number(quantitySelect ? quantitySelect.value : 1);
        
        const cartId = await ensureActiveCartId();
        const itemId = Number(addId);
        const itemName = event.target.getAttribute("data-item-name") || "Item";
        // ensures the cart id is active and adds the item to the cart.
        await api(`/api/carts/${cartId}/items`, {
            method: "POST",
            body: JSON.stringify({ itemId, quantity })
        });
        setStatus(statusEl, `${itemName} added to cart.`);
        showToast(`Added ${itemName} to cart`);
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
});

async function bootstrap() {
    try {
        await refreshItems();
        setStatus(statusEl, "Ready.");
    } catch (error) {
        setStatus(statusEl, error.message, true);
    }
}

bootstrap();
