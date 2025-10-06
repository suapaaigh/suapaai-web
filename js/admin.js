import {
    auth,
    db,
    doc,
    getDoc,
    setDoc,
    onAuthStateChanged
} from './firebase.js';

// DOM Elements
const providerRadios = document.querySelectorAll('input[name="provider"]');
const openaiConfig = document.getElementById('openai-config');
const geminiConfig = document.getElementById('gemini-config');
const saveConfigBtn = document.getElementById('save-config-btn');
const testConfigBtn = document.getElementById('test-config-btn');
const configMessage = document.getElementById('config-message');
const logoutBtn = document.getElementById('logout-btn');
const themeToggle = document.getElementById('theme-toggle');

// Theme toggle
const htmlElement = document.documentElement;
themeToggle?.addEventListener('click', () => {
    if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        htmlElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
});

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = 'index.html';
    } else {
        loadCurrentConfig();
    }
});

// Logout
logoutBtn?.addEventListener('click', async () => {
    try {
        await auth.signOut();
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
});

// Provider selection toggle
providerRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'openai') {
            openaiConfig.classList.remove('hidden');
            geminiConfig.classList.add('hidden');
        } else {
            openaiConfig.classList.add('hidden');
            geminiConfig.classList.remove('hidden');
        }
    });
});

// Load current configuration
async function loadCurrentConfig() {
    try {
        const configDoc = await getDoc(doc(db, 'config', 'apiSettings'));

        if (configDoc.exists()) {
            const config = configDoc.data();

            // Set provider
            const providerRadio = document.getElementById(`provider-${config.provider}`);
            if (providerRadio) {
                providerRadio.checked = true;
                providerRadio.dispatchEvent(new Event('change'));
            }

            // Set OpenAI settings
            if (config.openai) {
                document.getElementById('openai-key').value = config.openai.apiKey || '';
                document.getElementById('openai-model').value = config.openai.model || 'gpt-3.5-turbo';
            }

            // Set Gemini settings
            if (config.gemini) {
                document.getElementById('gemini-key').value = config.gemini.apiKey || '';
                document.getElementById('gemini-model').value = config.gemini.model || 'gemini-2.0-flash-exp';
            }

            // Update display
            updateCurrentConfigDisplay(config);
        } else {
            console.log('No configuration found, using defaults');
        }
    } catch (error) {
        console.error('Error loading config:', error);
        showMessage('Error loading configuration', 'error');
    }
}

// Update current config display
function updateCurrentConfigDisplay(config) {
    const provider = config.provider || '-';
    const providerConfig = config[provider] || {};
    const model = providerConfig.model || '-';
    const apiKey = providerConfig.apiKey ? `${providerConfig.apiKey.substring(0, 10)}...` : '-';
    const lastUpdated = config.lastUpdated ? new Date(config.lastUpdated).toLocaleString() : '-';

    document.getElementById('current-provider').textContent = provider.toUpperCase();
    document.getElementById('current-model').textContent = model;
    document.getElementById('current-key').textContent = apiKey;
    document.getElementById('last-updated').textContent = lastUpdated;
}

// Save configuration
saveConfigBtn?.addEventListener('click', async () => {
    const provider = document.querySelector('input[name="provider"]:checked').value;

    const config = {
        provider: provider,
        openai: {
            apiKey: document.getElementById('openai-key').value.trim(),
            model: document.getElementById('openai-model').value
        },
        gemini: {
            apiKey: document.getElementById('gemini-key').value.trim(),
            model: document.getElementById('gemini-model').value
        },
        lastUpdated: new Date().toISOString()
    };

    // Validate
    const currentProviderConfig = config[provider];
    if (!currentProviderConfig.apiKey) {
        showMessage('Please enter an API key for the selected provider', 'error');
        return;
    }

    try {
        saveConfigBtn.disabled = true;
        saveConfigBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Saving...';

        await setDoc(doc(db, 'config', 'apiSettings'), config);

        updateCurrentConfigDisplay(config);
        showMessage('Configuration saved successfully!', 'success');

        saveConfigBtn.disabled = false;
        saveConfigBtn.innerHTML = '<i class="fas fa-save mr-2"></i> Save Configuration';
    } catch (error) {
        console.error('Error saving config:', error);
        showMessage('Error saving configuration: ' + error.message, 'error');
        saveConfigBtn.disabled = false;
        saveConfigBtn.innerHTML = '<i class="fas fa-save mr-2"></i> Save Configuration';
    }
});

// Test API
testConfigBtn?.addEventListener('click', async () => {
    const provider = document.querySelector('input[name="provider"]:checked').value;

    let apiKey, model, endpoint;

    if (provider === 'openai') {
        apiKey = document.getElementById('openai-key').value.trim();
        model = document.getElementById('openai-model').value;
        endpoint = 'https://api.openai.com/v1/chat/completions';

        if (!apiKey) {
            showMessage('Please enter OpenAI API key', 'error');
            return;
        }

        await testOpenAI(apiKey, model, endpoint);
    } else {
        apiKey = document.getElementById('gemini-key').value.trim();
        model = document.getElementById('gemini-model').value;
        endpoint = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent`;

        if (!apiKey) {
            showMessage('Please enter Gemini API key', 'error');
            return;
        }

        await testGemini(apiKey, model, endpoint);
    }
});

// Test OpenAI API
async function testOpenAI(apiKey, model, endpoint) {
    try {
        testConfigBtn.disabled = true;
        testConfigBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Testing...';

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'system', content: 'You are a helpful assistant.' },
                    { role: 'user', content: 'Say "API test successful" if you can read this.' }
                ],
                max_tokens: 50
            })
        });

        const data = await response.json();

        if (response.ok && data.choices?.[0]?.message?.content) {
            showMessage(`✅ OpenAI API Test Successful!\nModel: ${model}\nResponse: ${data.choices[0].message.content}`, 'success');
        } else {
            throw new Error(data.error?.message || JSON.stringify(data));
        }

        testConfigBtn.disabled = false;
        testConfigBtn.innerHTML = '<i class="fas fa-vial mr-2"></i> Test API';
    } catch (error) {
        console.error('API test failed:', error);
        showMessage('❌ API Test Failed: ' + error.message, 'error');
        testConfigBtn.disabled = false;
        testConfigBtn.innerHTML = '<i class="fas fa-vial mr-2"></i> Test API';
    }
}

// Test Gemini API
async function testGemini(apiKey, model, endpoint) {
    try {
        testConfigBtn.disabled = true;
        testConfigBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Testing...';

        const response = await fetch(`${endpoint}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: 'Say "API test successful" if you can read this.'
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 50
                }
            })
        });

        const data = await response.json();

        if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
            showMessage(`✅ Gemini API Test Successful!\nModel: ${model}\nResponse: ${data.candidates[0].content.parts[0].text}`, 'success');
        } else {
            throw new Error(data.error?.message || JSON.stringify(data));
        }

        testConfigBtn.disabled = false;
        testConfigBtn.innerHTML = '<i class="fas fa-vial mr-2"></i> Test API';
    } catch (error) {
        console.error('API test failed:', error);
        showMessage('❌ API Test Failed: ' + error.message, 'error');
        testConfigBtn.disabled = false;
        testConfigBtn.innerHTML = '<i class="fas fa-vial mr-2"></i> Test API';
    }
}

// Show message
function showMessage(text, type) {
    configMessage.className = `mt-4 p-4 rounded-lg ${
        type === 'success'
            ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'
            : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
    }`;
    configMessage.textContent = text;
    configMessage.classList.remove('hidden');

    setTimeout(() => {
        configMessage.classList.add('hidden');
    }, 5000);
}
