// auth.js
// Handles all Firebase Authentication and Guest Session Logic

// --- INITIALIZATION AND GLOBAL REFERENCES ---

// Initialize Firebase Auth (assuming firebase.initializeApp was run in index.html)
const auth = firebase.auth();

window.currentUserRole = null; 

// Initialize database reference (needed for fetching roles)
const rolesRef = firebase.database().ref('user_roles');
// Global state variable to track the session type
let currentSessionType = 'unauthenticated'; // Can be 'unauthenticated', 'authenticated', or 'guest'

// Get references to HTML elements (Authentication & Session)
const authContainer = document.getElementById('authContainer');
const chatContainer = document.getElementById('chatContainer');
const userStatusText = document.getElementById('userStatusText');
const usernameInput = document.getElementById('username'); // Used to display/set the user's name


// Guest Mode Elements
const guestModeForm = document.getElementById('guestModeForm');
const guestUsernameInput = document.getElementById('guestUsernameInput');
const switchToGuestModeButton = document.getElementById('switchToGuestModeButton');
const startGuestSessionButton = document.getElementById('startGuestSessionButton');
const switchToAuthModeButton = document.getElementById('switchToAuthModeButton');
const endSessionButton = document.getElementById('endSessionButton');

const loginForm = document.getElementById('loginForm');
const loginEmailInput = document.getElementById('loginEmail');
const loginPasswordInput = document.getElementById('loginPassword');
const signInButton = document.getElementById('signInButton'); // Retained the ID for the button
const loginMessage = document.getElementById('loginMessage');

// Sign Up Elements
const signUpForm = document.getElementById('signUpForm');
const signUpEmailInput = document.getElementById('signUpEmail');
const signUpPasswordInput = document.getElementById('signUpPassword');
const signUpButtonActual = document.getElementById('signUpButtonActual');
const authDisplayNameInput = document.getElementById('authDisplayName');
const signUpMessage = document.getElementById('signUpMessage');
// --- AUTHENTICATION AND SESSION LOGIC ---

// Handle Sign Up
signUpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = signUpEmailInput.value;
    const password = signUpPasswordInput.value;
    const displayName = authDisplayNameInput.value.trim();
    signUpMessage.textContent = ''; // Clear previous errors

    if (!displayName) {
        signUpMessage.textContent = "Please enter a display name.";
        return;
    }

    auth.createUserWithEmailAndPassword(email, password)
        .then(userCredential => {
            return userCredential.user.updateProfile({
                displayName: displayName
            });
        })
        .catch(error => {
            signUpMessage.textContent = `Sign Up Error: ${error.message}`;
        });
});

// Handle Log In
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = loginEmailInput.value;
    const password = loginPasswordInput.value;
    loginMessage.textContent = ''; // Clear previous errors

    auth.signInWithEmailAndPassword(email, password)
        .catch(error => {
            loginMessage.textContent = `Login Error: ${error.message}`;
        });
});

// Guest Mode & Session Switching Handlers
switchToGuestModeButton.addEventListener('click', () => {
    authContainer.style.display = 'none';
    guestModeForm.style.display = 'block';
});

switchToAuthModeButton.addEventListener('click', () => {
    authContainer.style.display = 'block';
    guestModeForm.style.display = 'none';
});

startGuestSessionButton.addEventListener('click', () => {
    const guestName = guestUsernameInput.value.trim();
    if (guestName.length > 2) {
        currentSessionType = 'guest';
        
        // Set the username input field and make it editable
        usernameInput.value = guestName;
        usernameInput.disabled = false;
        
        // Update UI
        guestModeForm.style.display = 'none';
        chatContainer.style.display = 'block';
        userStatusText.textContent = `Guest: ${guestName}`;
    } else {
        alert("Please enter a username with at least 3 characters.");
    }
});

endSessionButton.addEventListener('click', () => {
    if (currentSessionType === 'authenticated') {
        auth.signOut(); // Triggers the onAuthStateChanged listener to handle cleanup
    } else if (currentSessionType === 'guest') {
        // Manually reset guest state
        currentSessionType = 'unauthenticated';
        usernameInput.value = '';
        chatContainer.style.display = 'none';
        authContainer.style.display = 'block';
    }
});


// Authentication State Listener (The core state machine)
auth.onAuthStateChanged(user => {
    if (user) {
        // User is signed in (Authenticated Mode)
        currentSessionType = 'authenticated';
        authContainer.style.display = 'none';
        guestModeForm.style.display = 'none';
        chatContainer.style.display = 'block';
        
        // --- 1. SET BASIC USERNAME/STATUS ---
        const authName = user.displayName || user.email.split('@')[0];
        usernameInput.value = authName; 
        usernameInput.disabled = true; 
        userStatusText.textContent = `Authenticated: ${user.email} (${authName})`; // Default status text
        
        // --- 2. FETCH ROLE (Updates the status text again when complete) ---
        rolesRef.child(user.uid).once('value', (snapshot) => {
            window.currentUserRole = snapshot.val(); 
            
            // This update is crucial: it shows the badge in the status bar 
            // and makes the role available globally for chat.js
            userStatusText.textContent = `Authenticated: ${user.email} (${authName})${window.currentUserRole ? ` [${window.currentUserRole}]` : ''}`;
        });
    } else if (currentSessionType !== 'guest') {
        // ... (rest of the sign-out logic) ...
        window.currentUserRole = null; // Clear the role on sign-out
        currentSessionType = 'unauthenticated';
        authContainer.style.display = 'block';
        guestModeForm.style.display = 'none';
        chatContainer.style.display = 'none';
        usernameInput.value = '';
        usernameInput.disabled = false; 
        authDisplayNameInput.style.display = 'block';
    }
    // If the user is a 'guest', we do nothing here, allowing the guest session to continue.
});
