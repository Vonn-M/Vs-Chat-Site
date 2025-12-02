// chat.js
// Handles core chat functionality: database connection, sending, and receiving messages.

// --- 1. INITIALIZATION AND GLOBAL REFERENCES ---

// Initialize Firebase App (Must be done BEFORE any other Firebase service calls)

// Get a reference to the database service
const database = firebase.database();

// Get references to HTML elements (Messaging)
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const messagesDiv = document.getElementById('messages');

// Reference to the 'messages' path in the Realtime Database
const messagesRef = database.ref('messages');



// --- 2. SENDING MESSAGES (HYBRID LOGIC) ---

messageForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    
    // Check global state variable from auth.js before allowing message send
    if (currentSessionType === 'unauthenticated') {
        alert("Please log in or start a guest session to send a message.");
        return; 
    }

    const username = usernameInput.value.trim(); 
    const messageText = messageInput.value.trim();
    
    if (messageText) {
        messagesRef.push({
            name: username || 'Anonymous',
            text: messageText,
            timestamp: firebase.database.ServerValue.TIMESTAMP 
        });

        // Clear the message input field
        messageInput.value = '';
    }
});


// --- 3. RECEIVING MESSAGES IN REAL-TIME ---

// chat.js

// --- 3. RECEIVING MESSAGES IN REAL-TIME ---

messagesRef.on('child_added', (snapshot) => {
    const message = snapshot.val(); 

    // Create the new div element
    const messageElement = document.createElement('div');
    
    // 1. FORMAT TIMESTAMP
    let timeString = '';
    if (message.timestamp) {
        const date = new Date(message.timestamp);
        timeString = date.toLocaleString('en-US', {
            month: 'numeric',
            day: 'numeric',
            year: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true 
        }); 
    }

    // 2. CHECK FOR BADGE (Only check if the message name matches the current name AND a role exists)
    let badgeHtml = '';
    const currentUserName = usernameInput.value.trim();
    
    // Check if the message was sent by the currently logged-in user AND they have a role loaded
    // We use a simple check to prevent errors if currentUserRole is not yet loaded or undefined.
    if (message.name === currentUserName && (window.currentUserRole && window.currentUserRole.length > 0)) { 
        badgeHtml = `<span class="badge ${currentUserRole.toLowerCase()}">${currentUserRole}</span>`;
    }

    // 3. RENDER MESSAGE
    messageElement.innerHTML = `
        <p>
            [${timeString}]
            <strong>${message.name}</strong>
            ${badgeHtml}  <b>|</b>      <span>${message.text}</span>
        </p>
    `;

    // 4. APPEND AND SCROLL
    messagesDiv.appendChild(messageElement);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

// --- Admin Clear Messages Logic (from previous step, make sure it's at the end of chat.js) ---

// Get reference to the clear button (ensure this is defined earlier or in a separate file if applicable)
const clearButton = document.getElementById('clearButton');

if (clearButton) {
    clearButton.addEventListener('click', () => {
        // ... (Clear message logic remains the same) ...
    });
}


