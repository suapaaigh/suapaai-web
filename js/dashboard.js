// Dashboard Navigation
import { refreshSidebar } from './sidebar.js';
import { loadChatHistory } from './bot.js';
import { loadTasks } from './copilot.js';

const dashboardHome = document.getElementById('dashboard-home');
const botInterface = document.getElementById('bot-interface');
const copilotInterface = document.getElementById('copilot-interface');
const companionInterface = document.getElementById('companion-interface');

// Navigation Functions
function showSection(section) {
    // Hide all sections
    dashboardHome.classList.add('hidden');
    botInterface.classList.add('hidden');
    copilotInterface.classList.add('hidden');
    companionInterface.classList.add('hidden');

    // Show selected section
    section.classList.remove('hidden');

    // Refresh sidebar when navigating
    refreshSidebar();
}

// Open Bot
document.getElementById('open-bot')?.addEventListener('click', () => {
    showSection(botInterface);
    loadChatHistory();
});

document.getElementById('close-bot')?.addEventListener('click', () => {
    showSection(dashboardHome);
});

// Open Copilot
document.getElementById('open-copilot')?.addEventListener('click', () => {
    showSection(copilotInterface);
    loadTasks();
});

document.getElementById('close-copilot')?.addEventListener('click', () => {
    showSection(dashboardHome);
});

// Open Companion
document.getElementById('open-companion')?.addEventListener('click', () => {
    showSection(companionInterface);
});

document.getElementById('close-companion')?.addEventListener('click', () => {
    showSection(dashboardHome);
});

// Export for use in other modules
export { showSection, dashboardHome, botInterface, copilotInterface, companionInterface };
