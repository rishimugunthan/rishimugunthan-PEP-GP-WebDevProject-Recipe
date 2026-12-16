/**
 * This script defines the CRUD operations for Recipe objects in the Recipe Management Application.
 */

const BASE_URL = "http://localhost:8081"; // backend URL

let recipes = [];

// Wait for DOM to fully load before accessing elements
window.addEventListener("DOMContentLoaded", () => {

    /* 
     * TODO: Get references to various DOM elements
     * - Recipe name and instructions fields (add, update, delete)
     * - Recipe list container
     * - Admin link and logout button
     * - Search input
    */

    const searchInput = document.getElementById("search-input");
    const searchButton = document.getElementById("search-button");
    const recipeList = document.getElementById("recipe-list");

    const addRecipeNameInput = document.getElementById("add-recipe-name-input");
    const addRecipeInstructionsInput = document.getElementById("add-recipe-instructions-input");
    const addRecipeButton = document.getElementById("add-recipe-submit-input");

    const updateRecipeNameInput = document.getElementById("update-recipe-name-input");
    const updateRecipeInstructionsInput = document.getElementById("update-recipe-instructions-input");
    const updateRecipeButton = document.getElementById("update-recipe-submit-input");

    const deleteRecipeNameInput = document.getElementById("delete-recipe-name-input");
    const deleteRecipeButton = document.getElementById("delete-recipe-submit-input");
    
    const adminLink = document.getElementById("admin-link");
    const logoutButton = document.getElementById("logout-button");

    const token = sessionStorage.getItem("auth-token", token);
    const isAdmin = sessionStorage.getItem("is-admin", isAdmin);

    if(token){
        logoutButton.hidden = false;
    }
    if(isAdmin === "true") {
        adminLink.hidden = false;
    }

    searchButton.addEventListener("click", searchRecipes);
    addRecipeButton.addEventListener("click", addRecipe);
    updateRecipeButton.addEventListener("click", updateRecipe);
    deleteRecipeButton.addEventListener("click", deleteRecipe);
    logoutButton.addEventListener("click", processLogout);

    getRecipes();
    
    /*
     * TODO: Show logout button if auth-token exists in sessionStorage
     */

    /*
     * TODO: Show admin link if is-admin flag in sessionStorage is "true"
     */

    /*
     * TODO: Attach event handlers
     * - Add recipe button → addRecipe()
     * - Update recipe button → updateRecipe()
     * - Delete recipe button → deleteRecipe()
     * - Search button → searchRecipes()
     * - Logout button → processLogout()
     */

    /*
     * TODO: On page load, call getRecipes() to populate the list
     */


    /**
     * TODO: Search Recipes Function
     * - Read search term from input field
     * - Send GET request with name query param
     * - Update the recipe list using refreshRecipeList()
     * - Handle fetch errors and alert user
     */
    async function searchRecipes() {
        // Implement search logic here
        const searchTerm = searchInput.value.trim();

        try {
            const response = await fetch(
                `${BASE_URL}/recipe?name=${encodedURIComponent(searchTerm)}`
            );

            if(response.status === 200) {
                recipes = await response.json();
                refreshRecipeList();
            }else if(response.status === 400) {
                recipes = [];
                refreshRecipeList();
                alert("No recipe found");
            } else {
                alert("Unable to search recipes");
            }
        } catch(error) {
            console.log(error);
            alert("Error while searching recipes");
        }
    }

    /**
     * TODO: Add Recipe Function
     * - Get values from add form inputs
     * - Validate both name and instructions
     * - Send POST request to /recipes
     * - Use Bearer token from sessionStorage
     * - On success: clear inputs, fetch latest recipes, refresh the list
     */
    async function addRecipe() {
        // Implement add logic here
        const name = addRecipeNameInput.value.trim();
        const instructions = addRecipeInstructionsInput.value.trim();

        if(!name || !instructions) {
            alert("Please fill all fields");
            return;
        }
        const responseBody = {
            name:name,
            instructions:instructions
        };

        const requestOptions = {
            method: "POST",
            headers: {
                "Content-Type": "applicataion/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(requestBody)
        };

        try {
            const response = await fetch(
                `${BASE_URL}/recipe`,
                requestOptions
            );
            if(response.status === 201) {
                alert("Recipe added successfully!");

                addRecipeNameInput.value = "",
                addRecipeInstructionsInput.value = "";

                await getRecipes();
            } else if (response.status === 401) {
                alert("Please login again");
            } else{ 
                alert("Unable to add recipe");
            }
        } catch(error) {
            console.error(error);
            alert("Error while adding recipe");
        }
    }

    /**
     * TODO: Update Recipe Function
     * - Get values from update form inputs
     * - Validate both name and updated instructions
     * - Fetch current recipes to locate the recipe by name
     * - Send PUT request to update it by ID
     * - On success: clear inputs, fetch latest recipes, refresh the list
     */
    async function updateRecipe() {
        // Implement update logic here
        const name = updateRecipeNameInput.value.trim();
        const instructions = updateRecipeInstructionsInput.value.trim();

        if(!name || !instructions) {
            alert("Please fill all fields");
            return;
        }

        try {
            await getRecipes();

            const recipe = recipe.find(
                r => r.name.toLowerCase() === name.toLowerCase()
            );

            if(!recipe) {
                alert("Recipe not found");
                return;
            }

            const requestBody = {
                ...recipe,
                instructions: instructions
            };

            const requestOptions = {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(requestBody)
            };

            const response = await fetch(
                `${BASE_URL}/recipe/${recipe.id}`,
                requestOptions
            );

            if(response.status === 200) {
                alert("Recipe updated successfully!");
                updateRecipeNameInput.value ="";
                updateRecipeInstructionsInput.value="";
                await getRecipes();
            } else if (response.status === 404) {
                alert("Recipe not found");
            } else {
                alert("Unable to update recipe");
            }
        }catch(error) {
            console.error(error);
            alert("Error while updating recipe");
        }
    }

    /**
     * TODO: Delete Recipe Function
     * - Get recipe name from delete input
     * - Find matching recipe in list to get its ID
     * - Send DELETE request using recipe ID
     * - On success: refresh the list
     */
    async function deleteRecipe() {
        // Implement delete logic here
        const name = deleteRecipeNameInput.value.trim();
        if(!name) {
            alert("Please enter recipe name");
            return;
        }

        try {
            await getRecipes();

            const recipe = recipes.find(
                r => r.name.toLowerCase() === name.toLowerCase()
            );

            if(!recipe) {
                alert("Recipe not found");
                return;
            }

            const response = await fetch(
                `${BASE_URL}/recipes/${recipe.id}`,
                {
                    method: "DELETE",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if(response.status === 200) {
                alert("Recipe deleted successfully!");
                deleteRecipeNameInput.value="";
                await getRecipes();
            } else if (response.status === 400) {
                alert("Recipe not found");
            } else {
                alert("Unable to delete recipe");
            }
        } catch(error) {
            console.log(error);
            alert("Error while deleting recipe");
        }
    }

    /**
     * TODO: Get Recipes Function
     * - Fetch all recipes from backend
     * - Store in recipes array
     * - Call refreshRecipeList() to display
     */
    async function getRecipes() {
        // Implement get logic here

        try {
            const response = await fetch(`${BASE_URL}/recipes`);
            if(response.status === 200) {
                recipes = await response.json();
            } else if(response.status === 404) {
                recipes = [];
            } else {
                alert("Unable to fetch recipes");
                return;
            }
            refreshRecipeList();
        } catch(error) {
            console.error(error);
            alert("Error while fetching recipes");
        }
    }

    /**
     * TODO: Refresh Recipe List Function
     * - Clear current list in DOM
     * - Create <li> elements for each recipe with name + instructions
     * - Append to list container
     */
    function refreshRecipeList() {
        // Implement refresh logic here
        recipeList.innerHTML ="";

        recipes.forEach(recipe => {
            const li = document.createElement("li");

            const recipeName = document.createElement("h3");
            recipeName.textContent = recipe.name;

            const RecipeInstructions = document.createElement("p");
            RecipeInstructions.textContent = recipe.instructions;

            li.appendChild(recipeName);
            li.appendChild(RecipeInstructions);
            recipeList.appendChild(li);
        })
    }

    /**
     * TODO: Logout Function
     * - Send POST request to /logout
     * - Use Bearer token from sessionStorage
     * - On success: clear sessionStorage and redirect to login
     * - On failure: alert the user
     */
    async function processLogout() {
        // Implement logout logic here
        const currentToken = sessionStorage.getItem("authToken");
        if (!currentToken) {
            sessionStorage.clear();
            window.location.href = "../login/login-page.html";
            return;
        }
        try {
            const response = await fetch(`${BASE_URL}/logout`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${currentToken}`
                }
            });
            if (response.status === 200) {
                alert("Logout successful!");
                sessionStorage.clear();
                window.location.href = "../login/login-page.html";
            } else {
                alert("Unable to logout");
            }
        } catch (error) {
            console.error(error);
            alert("Logout error");
        }
    }
});
