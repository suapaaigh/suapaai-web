import {
    auth,
    db,
    collection,
    getDocs,
    addDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    serverTimestamp
} from './firebase.js';

// Sidebar Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebarToggleMain = document.getElementById('sidebar-toggle-main');
const recentChatsList = document.getElementById('recent-chats-list');
const savedItemsList = document.getElementById('saved-items-list');
const newChatBtn = document.getElementById('new-chat-btn');

// Activity counters
const chatsTodayCount = document.getElementById('chats-today-count');
const activeTasksCount = document.getElementById('active-tasks-count');
const studyStreak = document.getElementById('study-streak');

// Sidebar Toggle for Mobile
sidebarToggle?.addEventListener('click', () => {
    sidebar.classList.add('-translate-x-full');
});

sidebarToggleMain?.addEventListener('click', () => {
    sidebar.classList.remove('-translate-x-full');
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth < 1024) {
        if (!sidebar.contains(e.target) && !sidebarToggleMain.contains(e.target)) {
            sidebar.classList.add('-translate-x-full');
        }
    }
});

// Initialize sidebar on mobile
if (window.innerWidth < 1024) {
    sidebar.classList.add('-translate-x-full');
}

// New Chat Button
newChatBtn?.addEventListener('click', () => {
    // Clear chat and go to bot interface
    const botInterface = document.getElementById('bot-interface');
    const dashboardHome = document.getElementById('dashboard-home');

    if (botInterface && dashboardHome) {
        // Clear chat messages
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            chatMessages.innerHTML = '';
            // Add welcome message
            const welcomeDiv = document.createElement('div');
            welcomeDiv.className = 'flex justify-start';
            welcomeDiv.innerHTML = `
                <div class="max-w-[80%] p-4 rounded-2xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white">
                    Hello! I'm Sua Pa AI, your educational companion. Ask me anything about your studies!
                </div>
            `;
            chatMessages.appendChild(welcomeDiv);
        }

        dashboardHome.classList.add('hidden');
        botInterface.classList.remove('hidden');
    }
});

// Load Recent Chats
async function loadRecentChats() {
    const user = auth.currentUser;
    if (!user) {
        console.log('No user logged in, skipping chat load');
        return;
    }

    console.log('Loading recent chats for user:', user.uid);

    try {
        const q = query(
            collection(db, 'chats'),
            where('userId', '==', user.uid),
            orderBy('timestamp', 'desc')
        );

        const querySnapshot = await getDocs(q);
        console.log(`Found ${querySnapshot.size} chat documents`);

        const chats = new Map(); // Use Map to group by unique conversations

        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            if (data.userMessage) {
                const chatKey = data.userMessage.substring(0, 50); // Use first 50 chars as key

                if (!chats.has(chatKey) && chats.size < 10) {
                    chats.set(chatKey, {
                        id: docSnap.id,
                        message: data.userMessage,
                        timestamp: data.timestamp
                    });
                }
            }
        });

        console.log(`Rendering ${chats.size} unique chats`);
        renderRecentChats(Array.from(chats.values()));
    } catch (error) {
        console.error('Error loading recent chats:', error);
        console.error('Error details:', error.message);
        // Show empty state on error
        renderRecentChats([]);
    }
}

function renderRecentChats(chats) {
    if (!recentChatsList) return;

    if (chats.length === 0) {
        recentChatsList.innerHTML = `
            <div class="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No recent chats yet
            </div>
        `;
        return;
    }

    recentChatsList.innerHTML = chats.map(chat => `
        <button class="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition group">
            <div class="flex items-start gap-2">
                <i class="fas fa-message text-gray-400 mt-1"></i>
                <div class="flex-1 min-w-0">
                    <div class="text-sm text-gray-700 dark:text-gray-300 truncate">
                        ${escapeHtml(chat.message)}
                    </div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        ${formatTimestamp(chat.timestamp)}
                    </div>
                </div>
                <button class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition" onclick="deleteChat('${chat.id}', event)">
                    <i class="fas fa-trash text-xs"></i>
                </button>
            </div>
        </button>
    `).join('');
}

// Load Saved Items
async function loadSavedItems() {
    const user = auth.currentUser;
    if (!user) return;

    try {
        const q = query(
            collection(db, 'savedItems'),
            where('userId', '==', user.uid),
            orderBy('timestamp', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const items = [];

        querySnapshot.forEach((docSnap) => {
            items.push({
                id: docSnap.id,
                ...docSnap.data()
            });
        });

        renderSavedItems(items);
    } catch (error) {
        console.error('Error loading saved items:', error);
        // Collection might not exist yet
        renderSavedItems([]);
    }
}

function renderSavedItems(items) {
    if (!savedItemsList) return;

    if (items.length === 0) {
        savedItemsList.innerHTML = `
            <div class="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No saved items yet
            </div>
        `;
        return;
    }

    savedItemsList.innerHTML = items.slice(0, 5).map(item => `
        <button class="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition group">
            <div class="flex items-start gap-2">
                <i class="fas fa-bookmark text-yellow-500 mt-1"></i>
                <div class="flex-1 min-w-0">
                    <div class="text-sm text-gray-700 dark:text-gray-300 truncate">
                        ${escapeHtml(item.title || item.content)}
                    </div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        ${item.type || 'Note'}
                    </div>
                </div>
                <button class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition" onclick="deleteSavedItem('${item.id}', event)">
                    <i class="fas fa-trash text-xs"></i>
                </button>
            </div>
        </button>
    `).join('');
}

// Load Activity Stats
async function loadActivityStats() {
    const user = auth.currentUser;
    if (!user) {
        console.log('No user logged in, skipping activity stats');
        return;
    }

    console.log('Loading activity stats for user:', user.uid);

    try {
        // Count chats today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const chatsQuery = query(
            collection(db, 'chats'),
            where('userId', '==', user.uid),
            where('timestamp', '>=', today)
        );

        const chatsSnapshot = await getDocs(chatsQuery);
        console.log(`Chats today: ${chatsSnapshot.size}`);
        if (chatsTodayCount) {
            chatsTodayCount.textContent = chatsSnapshot.size;
        }

        // Count active tasks
        const tasksQuery = query(
            collection(db, 'tasks'),
            where('userId', '==', user.uid),
            where('completed', '==', false)
        );

        const tasksSnapshot = await getDocs(tasksQuery);
        console.log(`Active tasks: ${tasksSnapshot.size}`);
        if (activeTasksCount) {
            activeTasksCount.textContent = tasksSnapshot.size;
        }

        // Calculate study streak
        const streak = calculateStudyStreak();
        console.log(`Study streak: ${streak}`);
        if (studyStreak) {
            studyStreak.textContent = streak;
        }
    } catch (error) {
        console.error('Error loading activity stats:', error);
        console.error('Error details:', error.message);
    }
}

function calculateStudyStreak() {
    // Get streak from localStorage
    const streakData = localStorage.getItem('studyStreak');
    if (!streakData) {
        // Initialize streak
        const newStreak = {
            count: 0,
            lastDate: new Date().toDateString()
        };
        localStorage.setItem('studyStreak', JSON.stringify(newStreak));
        return 0;
    }

    const streak = JSON.parse(streakData);
    const today = new Date().toDateString();
    const lastDate = new Date(streak.lastDate).toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (lastDate === today) {
        return streak.count;
    } else if (lastDate === yesterday) {
        // Continue streak
        streak.count++;
        streak.lastDate = today;
        localStorage.setItem('studyStreak', JSON.stringify(streak));
        return streak.count;
    } else {
        // Streak broken
        streak.count = 1;
        streak.lastDate = today;
        localStorage.setItem('studyStreak', JSON.stringify(streak));
        return 1;
    }
}

// Delete Chat
window.deleteChat = async function(chatId, event) {
    event?.stopPropagation();

    if (!confirm('Delete this chat?')) return;

    try {
        await deleteDoc(doc(db, 'chats', chatId));
        loadRecentChats();
        loadActivityStats();
    } catch (error) {
        console.error('Error deleting chat:', error);
    }
};

// Delete Saved Item
window.deleteSavedItem = async function(itemId, event) {
    event?.stopPropagation();

    if (!confirm('Delete this saved item?')) return;

    try {
        await deleteDoc(doc(db, 'savedItems', itemId));
        loadSavedItems();
    } catch (error) {
        console.error('Error deleting saved item:', error);
    }
};

// Save Item Function (to be called from other modules)
export async function saveItem(title, content, type = 'note') {
    const user = auth.currentUser;
    if (!user) return;

    try {
        await addDoc(collection(db, 'savedItems'), {
            userId: user.uid,
            title: title,
            content: content,
            type: type,
            timestamp: serverTimestamp()
        });

        loadSavedItems();
        return true;
    } catch (error) {
        console.error('Error saving item:', error);
        return false;
    }
}

// Helper Functions
function formatTimestamp(timestamp) {
    if (!timestamp) return 'Just now';

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize sidebar when dashboard loads
function initSidebar() {
    const user = auth.currentUser;
    if (!user) return;

    loadRecentChats();
    loadSavedItems();
    loadActivityStats();
}

// Refresh sidebar data
function refreshSidebar() {
    loadRecentChats();
    loadSavedItems();
    loadActivityStats();
}

// Auto-init sidebar when auth changes
auth.onAuthStateChanged((user) => {
    if (user) {
        // Wait for DOM to be ready
        setTimeout(initSidebar, 500);
    }
});

// Refresh sidebar data periodically
setInterval(() => {
    if (auth.currentUser) {
        loadActivityStats();
    }
}, 60000); // Every minute

// Export functions for use in other modules
export { initSidebar, refreshSidebar, loadRecentChats, loadSavedItems, loadActivityStats };
