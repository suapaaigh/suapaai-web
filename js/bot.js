import {
    auth,
    db,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    serverTimestamp,
    doc,
    getDoc
} from './firebase.js';

import { refreshSidebar } from './sidebar.js';

// DOM Elements
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

// AI API Configuration (loaded from Firebase)
let apiConfig = {
    provider: 'openai',
    openai: {
        apiKey: '',
        model: 'gpt-3.5-turbo'
    },
    gemini: {
        apiKey: '',
        model: 'gemini-2.0-flash-exp'
    }
};

// Ghana Education Service curriculum context
const GES_CONTEXT = `You are Sua Pa AI, an educational assistant for students in Ghana following the Ghana Education Service (GES) curriculum.
You help with subjects including Mathematics, English Language, Integrated Science, Social Studies, and other GES-approved subjects.
Provide accurate, helpful, and age-appropriate answers aligned with Ghanaian educational standards.
Be concise, clear, and use examples relevant to Ghanaian students.`;

// Load API configuration from Firebase
async function loadAPIConfig() {
    try {
        console.log('Loading API configuration from Firebase...');
        const configDoc = await getDoc(doc(db, 'config', 'apiSettings'));

        if (configDoc.exists()) {
            apiConfig = configDoc.data();
            console.log('API config loaded:', {
                provider: apiConfig.provider,
                model: apiConfig[apiConfig.provider]?.model
            });
        } else {
            console.log('No API config found, using defaults');
        }
    } catch (error) {
        console.error('Error loading API config:', error);
    }
}

// Load chat history on interface open
document.getElementById('open-bot')?.addEventListener('click', () => {
    loadChatHistory();
});

// Load API config on auth
auth.onAuthStateChanged((user) => {
    if (user) {
        loadAPIConfig();
    }
});

// Chat Form Submission
chatForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();

    if (!message) return;

    // Display user message
    addMessage(message, 'user');
    chatInput.value = '';

    // Show typing indicator
    const typingId = showTypingIndicator();

    try {
        // Get AI response
        const response = await getAIResponse(message);

        // Remove typing indicator
        removeTypingIndicator(typingId);

        // Display AI response
        addMessage(response, 'bot');

        // Save to Firebase
        await saveChatMessage(message, response);
    } catch (error) {
        console.error('Error getting AI response:', error);
        removeTypingIndicator(typingId);
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
    }
});

// Add message to chat interface
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `flex ${sender === 'user' ? 'justify-end' : 'justify-start'}`;

    const messageBubble = document.createElement('div');
    messageBubble.className = `max-w-[80%] p-4 rounded-2xl ${
        sender === 'user'
            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white'
    }`;

    // Parse markdown-style formatting
    const formattedText = formatMessage(text);
    messageBubble.innerHTML = formattedText;

    messageDiv.appendChild(messageBubble);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Format message with basic markdown
function formatMessage(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>')
        .replace(/```(.*?)```/gs, '<pre class="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-2 overflow-x-auto"><code>$1</code></pre>');
}

// Typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    const id = Date.now();
    typingDiv.id = `typing-${id}`;
    typingDiv.className = 'flex justify-start';

    typingDiv.innerHTML = `
        <div class="bg-gray-200 dark:bg-gray-700 p-4 rounded-2xl">
            <div class="flex gap-1">
                <div class="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style="animation-delay: 0s"></div>
                <div class="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                <div class="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style="animation-delay: 0.4s"></div>
            </div>
        </div>
    `;

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    const indicator = document.getElementById(`typing-${id}`);
    if (indicator) {
        indicator.remove();
    }
}

// Get AI Response (supports multiple providers)
async function getAIResponse(userMessage) {
    console.log('=== AI Response Function Called ===');
    console.log('Provider:', apiConfig.provider);

    const provider = apiConfig.provider;
    const providerConfig = apiConfig[provider];

    // Check if API key is configured
    if (!providerConfig?.apiKey) {
        console.log('Using fallback mode - API key not configured');
        return getFallbackResponse(userMessage);
    }

    console.log('API Key configured:', `Yes (${providerConfig.apiKey.substring(0, 10)}...)`);
    console.log('Model:', providerConfig.model);

    try {
        if (provider === 'openai') {
            return await getOpenAIResponse(userMessage, providerConfig);
        } else if (provider === 'gemini') {
            return await getGeminiResponse(userMessage, providerConfig);
        } else {
            throw new Error(`Unsupported provider: ${provider}`);
        }
    } catch (error) {
        console.error('AI API Error:', error);
        console.error('Error message:', error.message);
        console.log('Falling back to default responses...');
        return getFallbackResponse(userMessage);
    }
}

// OpenAI API call
async function getOpenAIResponse(userMessage, config) {
    console.log('Making API call to OpenAI...');

    const endpoint = 'https://api.openai.com/v1/chat/completions';
    const requestBody = {
        model: config.model,
        messages: [
            {
                role: 'system',
                content: GES_CONTEXT
            },
            {
                role: 'user',
                content: userMessage
            }
        ],
        temperature: 0.7,
        max_tokens: 1024
    };

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify(requestBody)
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
        const errorData = await response.json();
        console.error('OpenAI API Error Response:', errorData);
        throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.choices && data.choices[0]?.message?.content) {
        console.log('✓ Successfully got AI response');
        return data.choices[0].message.content;
    } else {
        throw new Error('Invalid response format from OpenAI');
    }
}

// Gemini API call
async function getGeminiResponse(userMessage, config) {
    console.log('Making API call to Gemini...');

    const endpoint = `https://generativelanguage.googleapis.com/v1/models/${config.model}:generateContent`;
    const requestBody = {
        contents: [{
            parts: [{
                text: `${GES_CONTEXT}\n\nStudent Question: ${userMessage}`
            }]
        }],
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024
        }
    };

    const response = await fetch(`${endpoint}?key=${config.apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
        const errorData = await response.json();
        console.error('Gemini API Error Response:', errorData);
        throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        console.log('✓ Successfully got AI response');
        return data.candidates[0].content.parts[0].text;
    } else {
        throw new Error('Invalid response format from Gemini');
    }
}

// Fallback response when AI API is not configured
function getFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Simple keyword-based responses for demo purposes
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        return "Hello! I'm Sua Pa AI, your educational companion. How can I help you with your studies today?";
    }

    if (lowerMessage.includes('math') || lowerMessage.includes('mathematics')) {
        return "I can help you with Mathematics! What specific topic would you like to explore? (Algebra, Geometry, Statistics, etc.)";
    }

    if (lowerMessage.includes('science')) {
        return "Science is fascinating! I can assist with Physics, Chemistry, and Biology. What would you like to learn about?";
    }

    if (lowerMessage.includes('english')) {
        return "I can help with English Language! Whether it's grammar, comprehension, or essay writing, I'm here to assist.";
    }

    if (lowerMessage.includes('help')) {
        return "I'm here to help with:\n- Mathematics\n- Science (Physics, Chemistry, Biology)\n- English Language\n- Social Studies\n- Study tips and explanations\n\nWhat subject interests you?";
    }

    return `Thank you for your message! To provide accurate, context-aware responses aligned with the Ghana Education Service curriculum, please configure your AI API key in the bot.js file. For now, feel free to ask about specific subjects like Math, Science, or English!`;
}

// Save chat to Firebase
async function saveChatMessage(userMessage, botResponse) {
    const user = auth.currentUser;
    if (!user) return;

    try {
        await addDoc(collection(db, 'chats'), {
            userId: user.uid,
            userMessage: userMessage,
            botResponse: botResponse,
            timestamp: serverTimestamp()
        });

        // Refresh sidebar to show new chat
        refreshSidebar();
    } catch (error) {
        console.error('Error saving chat:', error);
    }
}

// Load chat history from Firebase
async function loadChatHistory() {
    const user = auth.currentUser;
    if (!user) {
        console.log('No user logged in, cannot load chat history');
        return;
    }

    console.log('Loading chat history for user:', user.uid);

    // Clear existing messages
    if (chatMessages) {
        chatMessages.innerHTML = '';
    }

    try {
        const q = query(
            collection(db, 'chats'),
            where('userId', '==', user.uid),
            orderBy('timestamp', 'asc')
        );

        const querySnapshot = await getDocs(q);
        console.log(`Found ${querySnapshot.size} chat messages in history`);

        if (querySnapshot.empty) {
            // Show welcome message
            addMessage("Hello! I'm Sua Pa AI, your educational companion. Ask me anything about your studies!", 'bot');
        } else {
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                addMessage(data.userMessage, 'user');
                addMessage(data.botResponse, 'bot');
            });
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
        console.error('Error details:', error.message);
        addMessage("Hello! I'm Sua Pa AI, your educational companion. Ask me anything about your studies!", 'bot');
    }
}

// Export for use in other modules
export { loadChatHistory };

// Clear chat history button (optional - add to UI if needed)
window.clearChatHistory = function() {
    if (confirm('Are you sure you want to clear your chat history?')) {
        chatMessages.innerHTML = '';
        addMessage("Chat history cleared! How can I help you today?", 'bot');
    }
};
