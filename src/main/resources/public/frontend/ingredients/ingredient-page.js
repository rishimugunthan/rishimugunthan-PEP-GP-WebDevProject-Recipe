/**
 * This script defines the add, view, and delete operations for Ingredient objects in the Recipe Management Application.
 */

const BASE_URL = "http://localhost:8081"; // backend URL

/* 
 * TODO: Get references to various DOM elements
 * - addIngredientNameInput
 * - deleteIngredientNameInput
 * - ingredientListContainer
 * - searchInput (optional for future use)
 * - adminLink (if visible conditionally)
 */
const addIngredientNameInput = document.getElementById("add-ingredient-name-input");
const deleteIngredientNameInput = document.getElementById("delete-ingredient-name-input");
const ingredientListContainer = document.getElementById("ingredient-list");
const adminLink = document.getElementById("admin-link");
const logoutButton = document.getElementById("logout-button");


/* 
 * TODO: Attach 'onclick' events to:
 * - "add-ingredient-submit-button" → addIngredient()
 * - "delete-ingredient-submit-button" → deleteIngredient()
 */
const addIngredientSubmitButton = document.getElementById("add-ingredient-submit-button");
const deleteIngredientSubmitButton = document.getElementById("delete-ingredient-submit-button");
/*
 * TODO: Create an array to keep track of ingredients
 */
let ingredients = [];

function getAuthHeaders(includeJsonContentType = false) {
    const headers = {};
    if (includeJsonContentType) {
        headers["Content-Type"] = "application/json";
    }

    const token =
        sessionStorage.getItem("auth-token");

    if (token) {
        headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }

    return headers;
}
/* 
 * TODO: On page load, call getIngredients()
 */
function getIngredientName(item) {
    if (typeof item === "string") {
        return item;
    }
    return item?.name ?? item?.ingredientName ?? "";
}

function getIngredientId(item) {
    if (item && typeof item === "object") {
        return item.id ?? item.ingredientId ?? null;
    }
    return null;
}
if (addIngredientSubmitButton) {
    addIngredientSubmitButton.onclick = addIngredient;
}

if (deleteIngredientSubmitButton) {
    deleteIngredientSubmitButton.onclick = deleteIngredient;
}

if(logoutButton) {
    logoutButton.onclick = processLogout;
}
async function processLogout() {
    const token = sessionStorage.getItem("auth-token");
    if (token) {
        try {
            await fetch(`${BASE_URL}/logout`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
        } catch (error) {
            console.error("Logout error:", error);
        }
    }
    sessionStorage.clear();
    window.location.href = "../login/login-page.html";
}

window.addEventListener("DOMContentLoaded", () => {
    if (adminLink) {
        const isAdmin = sessionStorage.getItem("is-admin") === "true";
        adminLink.style.display = isAdmin ? "inline-block" : "none";
    }
    getIngredients();
});
/**
 * TODO: Add Ingredient Function
 * 
 * Requirements:
 * - Read and trim value from addIngredientNameInput
 * - Validate input is not empty
 * - Send POST request to /ingredients
 * - Include Authorization token from sessionStorage
 * - On success: clear input, call getIngredients() and refreshIngredientList()
 * - On failure: alert the user
 */
async function addIngredient() {
    // Implement add ingredient logic here
    const name = addIngredientNameInput ? addIngredientNameInput.value.trim() : "";

    if (!name) {
        alert("Please enter an ingredient name.");
        addIngredientNameInput?.focus();
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/ingredients`, {
            method: "POST",
            headers: getAuthHeaders(true),
            body: JSON.stringify({ name })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Failed to add ingredient (Status ${response.status})`);
        }

        addIngredientNameInput.value = "";
        await getIngredients();
        refreshIngredientList();
    } catch (error) {
        console.error("Error adding ingredient:", error);
        alert(`Could not add ingredient: ${error.message}`);
    }
}


/**
 * TODO: Get Ingredients Function
 * 
 * Requirements:
 * - Fetch all ingredients from backend
 * - Store result in `ingredients` array
 * - Call refreshIngredientList() to display them
 * - On error: alert the user
 */
async function getIngredients() {
    // Implement get ingredients logic here
    try {
        const response = await fetch(`${BASE_URL}/ingredients`, {
            method: "GET",
            headers: getAuthHeaders(false)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Failed to fetch ingredients (Status ${response.status})`);
        }

        const data = await response.json();
        ingredients = Array.isArray(data) ? data : (data.items ?? data.ingredients ?? []);
        refreshIngredientList();
    } catch (error) {
        console.error("Error fetching ingredients:", error);
        alert(`Could not load ingredients: ${error.message}`);
    }
}

/**
 * TODO: Delete Ingredient Function
 * 
 * Requirements:
 * - Read and trim value from deleteIngredientNameInput
 * - Search ingredientListContainer's <li> elements for matching name
 * - Determine ID based on index (or other backend logic)
 * - Send DELETE request to /ingredients/{id}
 * - On success: call getIngredients() and refreshIngredientList(), clear input
 * - On failure or not found: alert the user
 */
async function deleteIngredient() {
    // Implement delete ingredient logic here
    const targetName = deleteIngredientNameInput ? deleteIngredientNameInput.value.trim() : "";

    if (!targetName) {
        alert("Please enter an ingredient name to delete.");
        deleteIngredientNameInput?.focus();
        return;
    }

    if (!ingredientListContainer) {
        alert("Ingredient list container not found.");
        return;
    }

    const listItems = Array.from(ingredientListContainer.querySelectorAll("li"));
    const matchedIndex = listItems.findIndex((li) => {
        const text = (li.querySelector("p")?.textContent ?? li.textContent ?? "").trim();
        return text.toLowerCase() === targetName.toLowerCase();
    });

    if (matchedIndex === -1) {
        alert(`Ingredient "${targetName}" was not found in the list.`);
        return;
    }

    const matchedItem = ingredients[matchedIndex];
    const ingredientId = getIngredientId(matchedItem) ?? matchedIndex + 1;

    try {
        const response = await fetch(`${BASE_URL}/ingredients/${ingredientId}`, {
            method: "DELETE",
            headers: getAuthHeaders(false)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `Failed to delete ingredient (Status ${response.status})`);
        }

        deleteIngredientNameInput.value = "";
        await getIngredients();
        refreshIngredientList();
    } catch (error) {
        console.error("Error deleting ingredient:", error);
        alert(`Could not delete ingredient: ${error.message}`);
    }
}


/**
 * TODO: Refresh Ingredient List Function
 * 
 * Requirements:
 * - Clear ingredientListContainer
 * - Loop through `ingredients` array
 * - For each ingredient:
 *   - Create <li> and inner <p> with ingredient name
 *   - Append to container
 */
function refreshIngredientList() {
    // Implement ingredient list rendering logic here
    if (!ingredientListContainer) {
        return;
    }

    ingredientListContainer.innerHTML = "";

    ingredients.forEach((ingredient, index) => {
        const li = document.createElement("li");
        li.dataset.index = String(index);

        const id = getIngredientId(ingredient);
        if (id !== null) {
            li.dataset.id = String(id);
        }

        const p = document.createElement("p");
        p.textContent = getIngredientName(ingredient);

        li.appendChild(p);
        ingredientListContainer.appendChild(li);
    });
}
