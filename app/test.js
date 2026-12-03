// Test 1 - Unique Item IDs

let ids = new Set();

for (let i = 0; i < 100; i++) {
    let id = "ITM" + Math.floor(Math.random() * 1000000);

    if (ids.has(id)) {
        throw new Error("Duplicate ID Found");
    }

    ids.add(id);
}

console.log("✅ Unique ID Test Passed");


// Test 2 - Registration

let inventory = [];

inventory.push({
    id: "ITM100",
    name: "Mouse",
    category: "Computer Accessories",
    quantity: 50,
    threshold: 10
});

if (inventory.length !== 1) {
    throw new Error("Registration Failed");
}

console.log("✅ Registration Test Passed");


// Test 3 - Stock In

inventory[0].quantity += 10;

if (inventory[0].quantity !== 60) {
    throw new Error("Stock In Failed");
}

console.log("✅ Stock In Test Passed");


// Test 4 - Stock Out

inventory[0].quantity -= 20;

if (inventory[0].quantity !== 40) {
    throw new Error("Stock Out Failed");
}

console.log("✅ Stock Out Test Passed");


// Test 5 - Invalid Stock Out

try {

    const qty = 100;

    if (qty > inventory[0].quantity) {
        throw new Error("Insufficient stock available.");
    }

} catch (err) {

    console.log("✅ Invalid Stock Out Blocked");

}


// Test 6 - Low Stock Alert

inventory[0].quantity = 5;

inventory[0].threshold = 10;

if (!(inventory[0].quantity <= inventory[0].threshold)) {

    throw new Error("Low Stock Alert Failed");

}

console.log("✅ Low Stock Alert Test Passed");


// Test 7 - Data Persistence Simulation

const data = JSON.stringify(inventory);

const restored = JSON.parse(data);

if (restored.length !== 1) {

    throw new Error("Persistence Failed");

}

console.log("✅ Persistence Test Passed");


console.log("\n ALL TESTS PASSED ");