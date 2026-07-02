const CART_STORAGE_KEY = "storeSimulatorActiveCartId";

async function api(path, options = {}) {
    const response = await fetch(path, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed with ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

function money(value) {
    return Number(value).toFixed(2);
}

function setStatus(statusElement, message, isError = false) {
    statusElement.textContent = message;
    statusElement.style.color = isError ? "#b91c1c" : "#065f46";
}

function getActiveCartId() {
    const value = localStorage.getItem(CART_STORAGE_KEY);
    if (!value) {
        return null;
    }

    return Number(value);
}

function setActiveCartId(cartId) {
    localStorage.setItem(CART_STORAGE_KEY, String(cartId));
}

async function ensureActiveCartId() {
    const existingCartId = getActiveCartId();
    if (existingCartId) {
        try {
            await api(`/api/carts/${existingCartId}`);
            return existingCartId;
        } catch (_error) {
            // Stored cart no longer exists (e.g., DB reset); create a fresh cart.
        }
    }

    const newCart = await api("/api/carts", { method: "POST" });
    setActiveCartId(newCart.cartId);
    return newCart.cartId;
}
