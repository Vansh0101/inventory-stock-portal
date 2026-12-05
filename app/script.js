let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

function saveData() {
    localStorage.setItem("inventory", JSON.stringify(inventory));
}

function generateItemId() {
    let id;

    do {
        id = "ITM" + Math.floor(Math.random() * 1000000);
    } while (inventory.some(item => item.id === id));

    return id;
}

function registerItem() {

    const name = document.getElementById("itemName").value.trim();
    const category = document.getElementById("category").value;
    const quantity = parseInt(document.getElementById("quantity").value);
    const threshold = parseInt(document.getElementById("threshold").value);

    if (!name || !category || isNaN(quantity) || isNaN(threshold) || quantity < 0 || threshold < 0) {
        alert("Please fill all fields with valid non-negative numbers.");
        return;
    }

    if (inventory.some(i => i.name.toLowerCase() === name.toLowerCase() && i.category === category)) {
        alert("Item already exists.");
        return;
    }

    const item = {
        id: generateItemId(),
        name,
        category,
        quantity,
        threshold
    };

    inventory.push(item);

    saveData();
    renderInventory();

    document.getElementById("itemName").value = "";
    document.getElementById("category").value = "";
    document.getElementById("quantity").value = "";
    document.getElementById("threshold").value = "";
}

function stockIn() {

    const id = document.getElementById("stockItemId").value.trim();
    const qty = parseInt(document.getElementById("stockQty").value);

    const item = inventory.find(i => i.id === id);

    if (!item) {
        alert("Item not found.");
        return;
    }

    if (qty <= 0 || isNaN(qty)) {
        alert("Enter valid quantity.");
        return;
    }

    item.quantity += qty;

    saveData();
    renderInventory();
}

function stockOut() {

    const id = document.getElementById("stockItemId").value.trim();
    const qty = parseInt(document.getElementById("stockQty").value);

    const item = inventory.find(i => i.id === id);

    if (!item) {
        alert("Item not found.");
        return;
    }

    if (qty <= 0 || isNaN(qty)) {
        alert("Enter valid quantity.");
        return;
    }

    if (qty > item.quantity) {
        alert("Insufficient stock available.");
        return;
    }

    item.quantity -= qty;

    saveData();
    renderInventory();
}

function renderInventory() {

    const table = document.getElementById("inventoryTable");
    table.innerHTML = "";

    let totalQuantity = 0;
    let lowStockCount = 0;

    inventory.forEach(item => {

        totalQuantity += item.quantity;

        const lowStock = item.quantity <= item.threshold;

        if (lowStock) {
            lowStockCount++;
        }

        table.innerHTML += `
        <tr class="${lowStock ? 'low-stock' : ''}">
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.quantity}</td>
            <td>${item.threshold}</td>
            <td>${lowStock ? "Low Stock" : "Available"}</td>
        </tr>`;
    });

    document.getElementById("totalItems").textContent =
        inventory.length;

    document.getElementById("totalQuantity").textContent =
        totalQuantity;

    document.getElementById("lowStockCount").textContent =
        lowStockCount;

    showLowStockAlert();
}

function showLowStockAlert() {

    const alertContainer =
        document.getElementById("alertContainer");

    const lowStockItems =
        inventory.filter(item =>
            item.quantity <= item.threshold
        );

    if (lowStockItems.length === 0) {
        alertContainer.innerHTML = "";
        return;
    }

    let html = `
        <div class="alert">
        <strong>Low Stock Alert</strong><br><br>
    `;

    lowStockItems.forEach(item => {
        html += `
        ${item.name} (${item.id}) - Qty: ${item.quantity}<br>
        `;
    });

    html += "</div>";

    alertContainer.innerHTML = html;
}

renderInventory();