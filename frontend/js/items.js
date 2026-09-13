const itemImages = {
    "Scientific Calculator":
        "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80",

    "Tripod":
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80"
};


const fallbackImages = [
    "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80"
];


function getItemImage(item, index = 0) {

    // Use uploaded image if the item has one
    if (item.image) {

        if (item.image.startsWith("http")) {
            return item.image;
        }

        return `http://localhost:5000${item.image}`;
    }

    // Otherwise use the existing custom images
    return itemImages[item.name] ||
        fallbackImages[index % fallbackImages.length];
}


// =========================
// LOAD ALL ITEMS
// =========================

async function loadItems() {

    try {

        const response =
            await apiRequest("/items");

        const items =
            response.items || [];

        const container =
            document.getElementById("itemsGrid");

        if (!container) {
            console.error("itemsGrid element not found");
            return;
        }

        container.innerHTML = "";

        if (items.length === 0) {

            container.innerHTML = `
                <div class="empty-state">

                    <h3>
                        No items have been listed yet.
                    </h3>

                    <p>
                        Be the first person to list something!
                    </p>

                    <br>

                    <a
                        href="add-item.html"
                        class="btn btn-primary"
                    >
                        List an Item
                    </a>

                </div>
            `;

            return;
        }

        items.forEach((item, index) => {

            container.innerHTML +=
                createItemCard(item, index);

        });

    } catch (error) {

        console.error(
            "Load items error:",
            error
        );

        const container =
            document.getElementById("itemsGrid");

        if (container) {

            container.innerHTML = `
                <div class="empty-state">

                    <h3>
                        Could not load items.
                    </h3>

                    <p>
                        ${error.message}
                    </p>

                </div>
            `;
        }
    }
}


// =========================
// CREATE ITEM CARD
// =========================

function createItemCard(item, index) {

    return `
        <div class="item-card">

            <img
                src="${getItemImage(item, index)}"
                alt="${item.name}"
                class="item-image"
            >

            <div class="item-card-content">

                <span class="item-category">
                    ${item.category || "Other"}
                </span>

                <h3>
                    ${item.name}
                </h3>

                <p>
                    ${item.description || "No description available."}
                </p>

                <div class="item-card-bottom">

                    <span>
                        Deposit: ₹${item.deposit || 0}
                    </span>

                    <span class="${item.isAvailable ? "available" : "unavailable"}">
                        ${item.isAvailable ? "Available" : "Borrowed"}
                    </span>

                </div>

                <a
                    href="item.html?id=${item._id}"
                    class="btn btn-secondary"
                >
                    View Item
                </a>

            </div>

        </div>
    `;
}


// =========================
// SEARCH ITEMS
// =========================

async function searchItems() {

    try {

        const searchInput =
            document.getElementById("searchInput");

        const categoryInput =
            document.getElementById("categoryFilter");

        const search =
            searchInput
                ? searchInput.value.trim()
                : "";

        const category =
            categoryInput
                ? categoryInput.value
                : "";

        let endpoint =
            "/items/search?";

        if (search) {

            endpoint +=
                `search=${encodeURIComponent(search)}&`;
        }

        if (
            category &&
            category !== "All"
        ) {

            endpoint +=
                `category=${encodeURIComponent(category)}&`;
        }

        endpoint += "available=true";

        const response =
            await apiRequest(endpoint);

        const items =
            response.items || [];

        const container =
            document.getElementById("itemsGrid");

        if (!container) return;

        container.innerHTML = "";

        if (items.length === 0) {

            container.innerHTML = `
                <div class="empty-state">

                    <h3>
                        No matching items found.
                    </h3>

                    <p>
                        Try another search or category.
                    </p>

                </div>
            `;

            return;
        }

        items.forEach((item, index) => {

            container.innerHTML +=
                createItemCard(item, index);

        });

    } catch (error) {

        console.error(
            "Search error:",
            error
        );
    }
}


// =========================
// LOAD SINGLE ITEM
// =========================

async function loadItemDetails() {

    try {

        const params =
            new URLSearchParams(
                window.location.search
            );

        const itemId =
            params.get("id");

        if (!itemId) {
            throw new Error("No item ID found.");
        }

        const response =
            await apiRequest(
                `/items/${itemId}`
            );

        const item =
            response.item;

        if (!item) {
            throw new Error("Item not found.");
        }

        const name =
            document.getElementById("itemName");

        const description =
            document.getElementById("itemDescription");

        const category =
            document.getElementById("itemCategory");

        const deposit =
            document.getElementById("itemDeposit");

        const availability =
            document.getElementById("itemAvailability");

        const image =
            document.getElementById("itemImage");


        if (name) {
            name.textContent =
                item.name;
        }

        if (description) {
            description.textContent =
                item.description;
        }

        if (category) {
            category.textContent =
                item.category;
        }

        if (deposit) {
            deposit.textContent =
                `₹${item.deposit || 0}`;
        }

        if (availability) {

            availability.textContent =
                item.isAvailable
                    ? "Available"
                    : "Currently Borrowed";
        }

        if (image) {

            image.src =
                getItemImage(item);

            image.alt =
                item.name;
        }

    } catch (error) {

        console.error(
            "Item details error:",
            error
        );

        const name =
            document.getElementById("itemName");

        if (name) {

            name.textContent =
                "Could not load item";
        }
    }
}


// =========================
// REQUEST TO BORROW
// =========================

async function requestItem() {

    try {

        const params =
            new URLSearchParams(
                window.location.search
            );

        const itemId =
            params.get("id");

        const startDate =
            document.getElementById(
                "startDate"
            )?.value;

        const dueDate =
            document.getElementById(
                "dueDate"
            )?.value;

        if (!startDate || !dueDate) {

            alert(
                "Please select both dates."
            );

            return;
        }

        const response =
            await apiRequest(
                `/items/${itemId}/request`,
                {
                    method: "POST",

                    body: JSON.stringify({
                        startDate,
                        dueDate
                    })
                }
            );

        alert(
            response.message ||
            "Borrow request sent successfully!"
        );

    } catch (error) {

        alert(error.message);
    }
}


// =========================
// ADD ITEM
// =========================

async function addItem(event) {

    event.preventDefault();

    try {

        const name =
            document.getElementById(
                "name"
            ).value.trim();

        const description =
            document.getElementById(
                "description"
            ).value.trim();

        const category =
            document.getElementById(
                "category"
            ).value;

        const deposit =
            document.getElementById(
                "deposit"
            ).value;

        const imageInput =
            document.getElementById(
                "image"
            );

        const imageFile =
            imageInput?.files?.[0];


        // Create FormData for text + image
        const formData =
            new FormData();

        formData.append(
            "name",
            name
        );

        formData.append(
            "description",
            description
        );

        formData.append(
            "category",
            category
        );

        formData.append(
            "deposit",
            Number(deposit) || 0
        );


        if (imageFile) {

            formData.append(
                "image",
                imageFile
            );
        }


        const token =
            localStorage.getItem("token");


        const response =
            await fetch(
                "http://localhost:5000/api/items",
                {
                    method: "POST",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    },

                    body: formData
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to add item"
            );
        }


        alert(
            data.message ||
            "Item added successfully!"
        );


        window.location.href =
            "browse.html";


    } catch (error) {

        console.error(
            "Add item error:",
            error
        );

        alert(error.message);
    }
}


// =========================
// DELETE ITEM
// =========================

async function deleteItem(itemId) {

    try {

        if (
            !confirm(
                "Are you sure you want to delete this item?"
            )
        ) {
            return;
        }

        const response =
            await apiRequest(
                `/items/${itemId}`,
                {
                    method: "DELETE"
                }
            );

        alert(
            response.message ||
            "Item deleted successfully!"
        );

        await loadItems();

    } catch (error) {

        alert(error.message);
    }
}


// =========================
// LOAD HOME PAGE ITEMS
// =========================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (
            document.getElementById(
                "itemsGrid"
            )
        ) {

            loadItems();
        }

    }
);