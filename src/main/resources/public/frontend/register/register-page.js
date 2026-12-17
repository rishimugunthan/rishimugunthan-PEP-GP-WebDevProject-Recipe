/**
 * This script defines the registration functionality for the Registration page in the Recipe Management Application.
 */

const BASE_URL = "http://localhost:8081"; // backend URL

const usernameInput = document.getElementById("username-input");
const emailInput = document.getElementById("email-input");
const passwordInput = document.getElementById("password-input");
const repeatPasswordInput = document.getElementById("repeat-password-input");
const registerButton = document.getElementById("register-button");
const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", function(event){
    event.preventDefault();
    processRegistration();
});


/* 

 * TODO: Get references to various DOM elements
 * - usernameInput, emailInput, passwordInput, repeatPasswordInput, registerButton
 */


/* 
 * TODO: Ensure the register button calls processRegistration when clicked
 */


/**
 * TODO: Process Registration Function
 * 
 * Requirements:
 * - Retrieve username, email, password, and repeat password from input fields
 * - Validate all fields are filled
 * - Check that password and repeat password match
 * - Create a request body with username, email, and password
 * - Define requestOptions using method POST and proper headers
 * 
 * Fetch Logic:
 * - Send POST request to `${BASE_URL}/register`
 * - If status is 201:
 *      - Redirect user to login page
 * - If status is 409:
 *      - Alert that user/email already exists
 * - Otherwise:
 *      - Alert generic registration error
 * 
 * Error Handling:
 * - Wrap in try/catch
 * - Log error and alert user
 */
async function processRegistration() {
    // Implement registration logic here

    // Example placeholder:
    // const registerBody = { username, email, password };

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const repeatPassword = repeatPasswordInput.value;

    if(!username || !email || !password || !repeatPassword) {
        alert("Please fill the fields");
        return;
    }

    if(password !== repeatPassword) {
        alert("Passwords do not match");
        return;
    }
    const registerBody = {
        username: username,
        email: email,
        password: password
    }
const requestOptions = {
        method: "POST",
        // mode: "cors",
        // cache: "no-cache",
        // credentials: "same-origin",
        headers: {
            "Content-Type": "application/json",
            // "Access-Control-Allow-Origin": "*",
            // "Access-Control-Allow-Headers": "*"
        },
        // redirect: "follow",
        // referrerPolicy: "no-referrer",
        body: JSON.stringify(registerBody)
    };
    // await fetch(...)

    try{
        const response = await fetch(`${BASE_URL}/register`, requestOptions);

        if(response.status === 201) {
            // alert("Registration successful!");

            window.location.href = "../login/login-page.html";
        } else if (response.status === 409) {
            alert("Username already exists");
        } else {
            alert("Registration failed");
        }
    } catch(error) {
        console.error("Registration error:", error);
        alert("Unable to connect to server");
    }
}
