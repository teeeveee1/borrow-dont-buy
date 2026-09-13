document.addEventListener("DOMContentLoaded", async () => {
    requireLogin();

    const user = getUser();

    if (user) {
        document.getElementById("userName").textContent =
            user.name || "User";

        document.getElementById("userEmail").textContent =
            user.email || "";

        document.getElementById("avatar").textContent =
            (user.name || "U").charAt(0).toUpperCase();
    }

    await loadDashboard();
});


function getLoggedInUserId() {

    const user = getUser();

    if (user) {
        return user.id || user._id || null;
    }

    const token = localStorage.getItem("token");

    if (!token) return null;

    try {

        const payload =
            JSON.parse(atob(token.split(".")[1]));

        return (
            payload.userId ||
            payload.id ||
            payload._id ||
            null
        );

    } catch (error) {

        console.error("Could not read token:", error);

        return null;
    }
}


function getDashboardImage(item, index = 0) {

    if (item && item.image) {

        if (item.image.startsWith("http")) {
            return item.image;
        }

        return `http://localhost:5000${item.image}`;
    }

    const images = {
        "Scientific Calculator": "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80",
        "Tripod": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80"
    };

    return Object.hasOwn(images, item?.name)
        ? images[item.name]
        : "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="#eee9e5"/><text x="120" y="125" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#665c58">No image available</text></svg>');
}


async function loadDashboard() {

    await loadMyListings();
    await loadHistory();
    await loadBorrowRequests();
}


async function loadMyListings() {

    try {

        const response =
            await apiRequest("/items");

        const items =
            response.items || [];

        const userId =
            getLoggedInUserId();

        const myListings =
            document.getElementById("myListings");

        const myItems =
            items.filter(item => {

                const ownerId =
                    typeof item.owner === "object"
                        ? item.owner?._id
                        : item.owner;

                return String(ownerId) === String(userId);
            });

        document.getElementById("myItems").textContent =
            myItems.length;

        myListings.innerHTML = "";

        if (!myItems.length) {

            myListings.innerHTML = `
                <div class="empty-state">
                    <p>You haven't listed anything yet.</p>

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

        myItems.forEach((item, index) => {

            myListings.innerHTML += `

                <div class="list-row">

                    <img
                        class="list-row-image"
                        src="${getDashboardImage(item, index)}"
                        alt="${item.name}"
                    >

                    <div class="list-row-content">

                        <h3>
                            ${item.name}
                        </h3>

                        <small>
                            ${item.category}
                            · ₹${item.deposit || 0} deposit
                        </small>

                    </div>

                    <span class="status ${item.isAvailable ? "" : "borrowed"}">
                        ${item.isAvailable
                            ? "Available"
                            : "Borrowed"}
                    </span>

                    <div style="display:flex; gap:8px; margin-left:10px;">

                        <button
                            class="btn btn-secondary"
                            onclick="editItem('${item._id}')"
                        >
                            Edit
                        </button>

                        <button
                            class="btn btn-secondary"
                            onclick="deleteItem('${item._id}')"
                        >
                            Delete
                        </button>

                    </div>

                </div>
            `;
        });

    } catch (error) {

        console.error(
            "Listings error:",
            error
        );

        document.getElementById("myListings").innerHTML =
            `<p>Could not load your listings.</p>`;
    }
}


/* =========================
   EDIT ITEM
========================= */

async function editItem(itemId) {

    try {

        const response =
            await apiRequest(`/items/${itemId}`);

        const item =
            response.item || response;

        const name =
            prompt(
                "Item name:",
                item.name || ""
            );

        if (name === null) return;

        const description =
            prompt(
                "Description:",
                item.description || ""
            );

        if (description === null) return;

        const category =
            prompt(
                "Category:",
                item.category || ""
            );

        if (category === null) return;

        const deposit =
            prompt(
                "Deposit amount:",
                item.deposit || 0
            );

        if (deposit === null) return;

        const updated =
            await apiRequest(`/items/${itemId}`, {
                method: "PUT",

                body: JSON.stringify({
                    name: name.trim(),
                    description: description.trim(),
                    category: category.trim(),
                    deposit: Number(deposit)
                })
            });

        alert(
            updated.message ||
            "Item updated successfully."
        );

        await loadDashboard();

    } catch (error) {

        console.error(
            "Edit item error:",
            error
        );

        alert(
            error.message ||
            "Could not update the item."
        );
    }
}


/* =========================
   DELETE ITEM
========================= */

async function deleteItem(itemId) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this item?"
        );

    if (!confirmed) return;

    try {

        const response =
            await apiRequest(`/items/${itemId}`, {
                method: "DELETE"
            });

        alert(
            response.message ||
            "Item deleted successfully."
        );

        await loadDashboard();

    } catch (error) {

        console.error(
            "Delete item error:",
            error
        );

        alert(
            error.message ||
            "Could not delete the item."
        );
    }
}


/* =========================
   BORROWING HISTORY
========================= */

async function loadHistory() {

    try {

        const response =
            await apiRequest("/history/borrowed");

        const history =
            Array.isArray(response)
                ? response
                : response.history || [];

        const box =
            document.getElementById("borrowingHistory");

        const activeBorrowings =
            history.filter(request =>
                request.status === "accepted"
            );

        document.getElementById("borrowedCount").textContent =
            activeBorrowings.length;

        box.innerHTML = "";

        if (!history.length) {

            box.innerHTML =
                "<p>No borrowing history yet.</p>";

            return;
        }

        history.forEach((request, index) => {

            const item =
                request.item || {};

            const returnButton =
                request.status === "accepted"

                    ? `
                        <button
                            class="btn btn-primary"
                            onclick="returnItem('${request._id}')"
                        >
                            Return Item
                        </button>
                    `

                    : "";

            box.innerHTML += `

                <div class="list-row">

                    <img
                        class="list-row-image"
                        src="${getDashboardImage(item, index)}"
                        alt="${item.name || "Item"}"
                    >

                    <div class="list-row-content">

                        <h3>
                            ${item.name || "Borrowed item"}
                        </h3>

                        <small>
                            Status: ${request.status}
                        </small>

                        ${
                            request.startDate
                                ? `
                                    <small>
                                        From:
                                        ${formatDate(request.startDate)}
                                    </small>
                                `
                                : ""
                        }

                        ${
                            request.dueDate
                                ? `
                                    <small>
                                        Due:
                                        ${formatDate(request.dueDate)}
                                    </small>
                                `
                                : ""
                        }

                    </div>

                    ${
                        request.status === "accepted"
                            ? `
                                <div style="display:flex; align-items:center; gap:10px;">
                                    ${returnButton}
                                </div>
                            `
                            : ""
                    }

                </div>
            `;
        });

    } catch (error) {

        console.error(
            "History error:",
            error
        );

        document.getElementById("borrowingHistory").innerHTML =
            "<p>Could not load borrowing history.</p>";
    }
}


/* =========================
   RETURN ITEM
========================= */

async function returnItem(requestId) {

    const confirmed =
        confirm(
            "Are you sure you want to return this item?"
        );

    if (!confirmed) {
        return;
    }

    try {

        const response =
            await apiRequest(
                `/tracking/return/${requestId}`,
                {
                    method: "PUT"
                }
            );

        alert(
            response.message ||
            "Item returned successfully."
        );

        await loadDashboard();

    } catch (error) {

        console.error(
            "Return error:",
            error
        );

        alert(
            error.message ||
            "Could not return the item."
        );
    }
}


/* =========================
   BORROW REQUESTS
========================= */

async function loadBorrowRequests() {

    try {

        const response =
            await apiRequest("/items/requests");

        const requests =
            Array.isArray(response)
                ? response
                : response.requests || [];

        const box =
            document.getElementById("borrowRequests");

        const pendingRequests =
            requests.filter(
                request =>
                    request.status === "pending"
            );

        document.getElementById("pendingCount").textContent =
            pendingRequests.length;

        box.innerHTML = "";

        if (!pendingRequests.length) {

            box.innerHTML =
                "<p>No pending borrow requests.</p>";

            return;
        }

        pendingRequests.forEach(request => {

            const item =
                request.item || {};

            const borrower =
                request.borrower || {};

            box.innerHTML += `

                <div class="list-row">

                    <div class="list-row-content">

                        <h3>
                            ${item.name || "Item"}
                        </h3>

                        <small>
                            Requested by:
                            ${borrower.name || "User"}
                        </small>

                        <small>
                            From:
                            ${formatDate(request.startDate)}
                            →
                            ${formatDate(request.dueDate)}
                        </small>

                        <small>
                            Deposit:
                            ₹${request.deposit || item.deposit || 0}
                        </small>

                    </div>

                    <div style="display:flex; gap:10px;">

                        <button
                            class="btn btn-primary"
                            onclick="updateRequest('${request._id}', 'accepted')"
                        >
                            Accept
                        </button>

                        <button
                            class="btn btn-secondary"
                            onclick="updateRequest('${request._id}', 'rejected')"
                        >
                            Reject
                        </button>

                    </div>

                </div>
            `;
        });

    } catch (error) {

        console.error(
            "Requests error:",
            error
        );

        document.getElementById("borrowRequests").innerHTML =
            `<p>Could not load borrow requests.</p>`;
    }
}


/* =========================
   ACCEPT / REJECT REQUEST
========================= */

async function updateRequest(requestId, status) {

    try {

        const response =
            await apiRequest(
                `/items/requests/${requestId}`,
                {
                    method: "PUT",

                    body: JSON.stringify({
                        status
                    })
                }
            );

        alert(
            response.message ||
            `Request ${status}.`
        );

        await loadDashboard();

    } catch (error) {

        alert(error.message);
    }
}


function formatDate(date) {

    if (!date) {
        return "Not specified";
    }

    return new Date(date).toLocaleDateString(
        "en-IN"
    );
}