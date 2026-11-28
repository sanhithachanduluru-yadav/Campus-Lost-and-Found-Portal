const API_URL = "/api";

// ===============================
// AUTHENTICATION HELPERS
// ===============================

function getToken() {
    return localStorage.getItem("token");
}

function getUser() {
    return JSON.parse(localStorage.getItem("user") || "null");
}

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${getToken()}`
    };
}

async function apiRequest(url, options = {}) {
    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers: {
            ...authHeaders(),
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

function showMessage(message, isError = false) {
    const element = document.getElementById("message");

    if (element) {
        element.textContent = message;
        element.style.color = isError ? "#c0392b" : "#16845b";
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login.html";
}

// ===============================
// REGISTER
// ===============================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        try {
            const data = await apiRequest("/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    name: document.getElementById("name").value.trim(),
                    email: document.getElementById("email").value.trim(),
                    password: document.getElementById("password").value
                })
            });

            showMessage(data.message || "Registration successful!");

            setTimeout(() => {
                window.location.href = "/login.html";
            }, 1000);

        } catch (error) {
            showMessage(error.message, true);
        }
    });
}

// ===============================
// LOGIN
// ===============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        try {
            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: document.getElementById("email").value.trim(),
                    password: document.getElementById("password").value
                })
            });

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            if (data.user.role === "admin") {
                window.location.href = "/admin-dashboard.html";
            } else {
                window.location.href = "/student-dashboard.html";
            }

        } catch (error) {
            showMessage(error.message, true);
        }
    });
}

// ===============================
// HTML SECURITY HELPER
// ===============================

function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ===============================
// ITEM CARD
// ===============================

function createItemCard(item) {
    const card = document.createElement("div");
    card.className = "item-card";

    card.innerHTML = `
        <div class="item-card-content">
            <span class="tag">${escapeHTML(item.listingType)}</span>
            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>
            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
            <p><strong>Date:</strong> ${item.date ? new Date(item.date).toLocaleDateString() : ""}</p>
            <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>

            ${
                item.listingType === "Found" && item.status === "Available"
                ? `<button class="btn" onclick="claimItem('${item._id}')">Claim Item</button>`
                : ""
            }
        </div>
    `;

    return card;
}

// ===============================
// LOAD ALL ITEMS
// ===============================

async function loadItems() {
    try {
        const data = await apiRequest("/items");
        const items = Array.isArray(data) ? data : data.items || [];

        const container = document.getElementById("itemsList");

        if (!container) return;

        container.innerHTML = "";

        if (items.length === 0) {
            container.textContent = "No items found.";
            return;
        }

        items.forEach(item => {
            container.appendChild(createItemCard(item));
        });

    } catch (error) {
        console.error(error);
    }
}

// ===============================
// SEARCH ITEMS
// ===============================

async function searchItems() {
    const keyword = document.getElementById("searchKeyword").value.trim();
    const listingType = document.getElementById("searchType").value;

    try {
        const params = new URLSearchParams();

        if (keyword) params.append("keyword", keyword);
        if (listingType) params.append("listingType", listingType);

        const data = await apiRequest(`/items/search?${params.toString()}`);

        const items = Array.isArray(data) ? data : data.items || [];
        const container = document.getElementById("itemsList");

        container.innerHTML = "";

        if (items.length === 0) {
            container.textContent = "No matching items found.";
            return;
        }

        items.forEach(item => {
            container.appendChild(createItemCard(item));
        });

    } catch (error) {
        alert(error.message);
    }
}

// ===============================
// REPORT ITEM - NO IMAGE FIELD
// ===============================

const reportForm = document.getElementById("reportForm");

if (reportForm) {
    reportForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const itemData = {
            title: document.getElementById("title").value.trim(),
            description: document.getElementById("description").value.trim(),
            category: document.getElementById("category").value,
            location: document.getElementById("location").value.trim(),
            date: document.getElementById("date").value,
            listingType: document.getElementById("listingType").value,
            
        };
        console.log("ITEM DATA:", itemData);

        if (
            !itemData.title ||
            !itemData.description ||
            !itemData.category ||
            !itemData.location ||
            !itemData.date ||
            !itemData.listingType
        ) {
            showMessage("Please fill all required fields.", true);
            return;
        }

        try {
            const data = await apiRequest("/items", {
                method: "POST",
                body: JSON.stringify(itemData)
            });

            showMessage(data.message || "Item reported successfully!");

            reportForm.reset();

        } catch (error) {
            showMessage(error.message, true);
        }
    });
}

// ===============================
// CLAIM ITEM
// ===============================

async function claimItem(itemId) {
    const description = prompt("Explain why you are claiming this item:");

    if (!description || !description.trim()) {
        return;
    }

    const contactNumber = prompt("Enter your contact number:");

    if (!contactNumber || !contactNumber.trim()) {
        return;
    }

    try {
        await apiRequest("/claims", {
            method: "POST",
            body: JSON.stringify({
                item: itemId,
                description: description.trim(),
                contactNumber: contactNumber.trim()
            })
        });

        alert("Claim submitted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// ===============================
// LOAD MY CLAIMS
// ===============================

async function loadMyClaims() {
    try {
        const data = await apiRequest("/claims/myclaims");
        const claims = Array.isArray(data) ? data : data.claims || [];

        const container = document.getElementById("claimsList");

        if (!container) return;

        container.innerHTML = "";

        if (claims.length === 0) {
            container.textContent = "You have not submitted any claims yet.";
            return;
        }

        claims.forEach(claim => {
            const card = document.createElement("div");
            card.className = "item-card";

            card.innerHTML = `
                <div class="item-card-content">
                    <h3>${escapeHTML(claim.item?.title || "Item")}</h3>
                    <p>${escapeHTML(claim.description)}</p>
                    <p><strong>Contact:</strong> ${escapeHTML(claim.contactNumber)}</p>
                    <p><strong>Claim Status:</strong> ${escapeHTML(claim.status)}</p>
                </div>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);
    }
}

// ===============================
// RECENT ITEMS - STUDENT DASHBOARD
// ===============================

async function loadRecentItems() {
    try {
        const data = await apiRequest("/items");
        const items = Array.isArray(data) ? data : data.items || [];

        const container = document.getElementById("recentItems");

        if (!container) return;

        container.innerHTML = "";

        if (items.length === 0) {
            container.textContent = "No recent items available.";
            return;
        }

        items.slice(0, 3).forEach(item => {
            container.appendChild(createItemCard(item));
        });

    } catch (error) {
        console.error(error);
    }
}

// ===============================
// ADMIN DASHBOARD
// ===============================

async function loadAdminDashboard() {
    const itemsContainer = document.getElementById("adminItems");
    const claimsContainer = document.getElementById("adminClaims");

    if (!itemsContainer || !claimsContainer) return;

    try {
        const [itemsData, claimsData] = await Promise.all([
            apiRequest("/items"),
            apiRequest("/claims")
        ]);

        const items = Array.isArray(itemsData)
            ? itemsData
            : itemsData.items || [];

        const claims = Array.isArray(claimsData)
            ? claimsData
            : claimsData.claims || [];

        document.getElementById("totalItems").textContent = items.length;

        document.getElementById("lostItems").textContent =
            items.filter(item => item.listingType === "Lost").length;

        document.getElementById("foundItems").textContent =
            items.filter(item => item.listingType === "Found").length;

        document.getElementById("pendingClaims").textContent =
            claims.filter(claim => claim.status === "Pending").length;

        // Display items

        itemsContainer.innerHTML = "";

        items.forEach(item => {
            const row = document.createElement("div");
            row.className = "admin-row";

            const title = document.createElement("strong");
            title.textContent = item.title;

            const details = document.createElement("span");
            details.textContent =
                `${item.listingType} | ${item.status}`;

            const select = document.createElement("select");

            ["Available", "Claimed", "Returned"].forEach(status => {
                const option = document.createElement("option");

                option.value = status;
                option.textContent = status;
                option.selected = item.status === status;

                select.appendChild(option);
            });

            const updateButton = document.createElement("button");
            updateButton.className = "btn btn-small";
            updateButton.textContent = "Update";

            updateButton.onclick = async () => {
                try {
                    await apiRequest(`/items/${item._id}`, {
                        method: "PUT",
                        body: JSON.stringify({
                            status: select.value
                        })
                    });

                    alert("Item status updated!");
                    loadAdminDashboard();

                } catch (error) {
                    alert(error.message);
                }
            };

            row.append(title, details, select, updateButton);
            itemsContainer.appendChild(row);
        });

        // Display claims

        claimsContainer.innerHTML = "";

        if (claims.length === 0) {
            claimsContainer.textContent = "No claims submitted yet.";
        }

        claims.forEach(claim => {
            const row = document.createElement("div");
            row.className = "admin-row";

            const details = document.createElement("span");

            details.textContent =
                `${claim.item?.title || "Item"} | ${claim.status} | ${claim.description}`;

            row.appendChild(details);

            if (claim.status === "Pending") {
                ["Approved", "Rejected"].forEach(status => {
                    const button = document.createElement("button");

                    button.className = "btn btn-small";
                    button.textContent = status;

                    button.onclick = async () => {
                        try {
                            await apiRequest(`/claims/${claim._id}`, {
                                method: "PUT",
                                body: JSON.stringify({ status })
                            });

                            alert(`Claim ${status.toLowerCase()}!`);
                            loadAdminDashboard();

                        } catch (error) {
                            alert(error.message);
                        }
                    };

                    row.appendChild(button);
                });
            }

            claimsContainer.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// ===============================
// PAGE ACCESS AND INITIALIZATION
// ===============================

document.addEventListener("DOMContentLoaded", () => {
    const token = getToken();
    const user = getUser();

    const path = window.location.pathname;

    const isStudentDashboard =
        path.endsWith("/student-dashboard.html");

    const isAdminDashboard =
        path.endsWith("/admin-dashboard.html");

    const isProtectedPage =
        isStudentDashboard ||
        isAdminDashboard ||
        path.endsWith("/items.html") ||
        path.endsWith("/report.html") ||
        path.endsWith("/myclaims.html");

    if (isProtectedPage && !token) {
        window.location.href = "/login.html";
        return;
    }

    if (isStudentDashboard && user?.role !== "student") {
        window.location.href = user?.role === "admin"
            ? "/admin-dashboard.html"
            : "/login.html";
        return;
    }

    if (isAdminDashboard && user?.role !== "admin") {
        window.location.href = "/student-dashboard.html";
        return;
    }

    if (document.getElementById("recentItems")) {
        loadRecentItems();
    }

    if (document.getElementById("itemsList")) {
        loadItems();
    }

    if (document.getElementById("claimsList")) {
        loadMyClaims();
    }

    if (document.getElementById("adminItems")) {
        loadAdminDashboard();
    }
});