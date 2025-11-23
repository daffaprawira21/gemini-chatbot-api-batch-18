
document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle.querySelector('i');

    // --- Theme Switcher ---
    const applyTheme = (theme) => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        if (theme === 'dark') {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        } else {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        }
    };

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
    });

    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);


    // --- Chat Logic ---

    // Function to add a message to the chat box with new structure
    const addMessage = (content, sender, isThinking = false) => {
        const messageContainer = document.createElement('div');
        messageContainer.classList.add('message-container', `${sender}-container`);

        // Icon
        const iconDiv = document.createElement('div');
        iconDiv.classList.add('icon');
        const icon = document.createElement('i');
        icon.classList.add('fas', sender === 'user' ? 'fa-user' : 'fa-robot');
        iconDiv.appendChild(icon);

        // Message bubble
        const messageBubble = document.createElement('div');
        messageBubble.classList.add('message', `${sender}-message`);

        if (isThinking) {
            messageBubble.classList.add('thinking');
            messageBubble.innerHTML = `
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            `;
        } else {
            messageBubble.textContent = content;
        }

        messageContainer.appendChild(iconDiv);
        messageContainer.appendChild(messageBubble);
        chatBox.appendChild(messageContainer);

        // Scroll to the bottom
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageBubble; // Return the bubble itself for modification
    };

    // Handle form submission
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userText = userInput.value.trim();

        if (!userText) {
            return;
        }

        // 1. Add user's message
        addMessage(userText, 'user');
        userInput.value = '';

        // 2. Show "Thinking..." animation
        const thinkingMessage = addMessage('', 'bot', true);

        try {
            // 3. Send message to backend
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userText }],
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();
            
            // 4. Replace "Thinking..." with AI's reply
            thinkingMessage.classList.remove('thinking');
            thinkingMessage.innerHTML = ''; // Clear the dots

            if (data && data.result) {
                // Remove markdown-style bolding (**) from the response
                thinkingMessage.textContent = data.result.replaceAll('**', '');
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
                thinkingMessage.classList.add('error-message');
            }

        } catch (error) {
            console.error('Error:', error);
            // 5. Handle errors
            thinkingMessage.classList.remove('thinking');
            thinkingMessage.innerHTML = ''; // Clear the dots
            thinkingMessage.textContent = 'Failed to get response from server.';
            thinkingMessage.classList.add('error-message');
        } finally {
            // Final scroll to make sure the response is visible
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    });
});
