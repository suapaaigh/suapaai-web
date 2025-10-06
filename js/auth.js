import {
    auth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    googleProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    updateProfile
} from './firebase.js';

// DOM Elements
const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const resetForm = document.getElementById('reset-form');
const authError = document.getElementById('auth-error');
const authSuccess = document.getElementById('auth-success');

// Toggle Forms
document.getElementById('show-register')?.addEventListener('click', () => {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    resetForm.classList.add('hidden');
    clearMessages();
});

document.getElementById('show-login')?.addEventListener('click', () => {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    resetForm.classList.add('hidden');
    clearMessages();
});

document.getElementById('show-forgot-password')?.addEventListener('click', () => {
    loginForm.classList.add('hidden');
    registerForm.classList.add('hidden');
    resetForm.classList.remove('hidden');
    clearMessages();
});

document.getElementById('back-to-login')?.addEventListener('click', () => {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    resetForm.classList.add('hidden');
    clearMessages();
});

// Helper Functions
function showError(message) {
    authError.textContent = message;
    authError.classList.remove('hidden');
    setTimeout(() => authError.classList.add('hidden'), 5000);
}

function showSuccess(message) {
    authSuccess.textContent = message;
    authSuccess.classList.remove('hidden');
    setTimeout(() => authSuccess.classList.add('hidden'), 5000);
}

function clearMessages() {
    authError.classList.add('hidden');
    authSuccess.classList.add('hidden');
}

// Login
document.getElementById('login-form-element')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        showSuccess('Login successful!');
    } catch (error) {
        console.error('Login error:', error);
        showError(getErrorMessage(error.code));
    }
});

// Register
document.getElementById('register-form-element')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        showSuccess('Account created successfully!');
    } catch (error) {
        console.error('Registration error:', error);
        showError(getErrorMessage(error.code));
    }
});

// Google Sign In
document.getElementById('google-login-btn')?.addEventListener('click', async () => {
    try {
        await signInWithPopup(auth, googleProvider);
        showSuccess('Login successful!');
    } catch (error) {
        console.error('Google login error:', error);
        showError(getErrorMessage(error.code));
    }
});

// Password Reset
document.getElementById('reset-form-element')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('reset-email').value;

    try {
        await sendPasswordResetEmail(auth, email);
        showSuccess('Password reset email sent! Check your inbox.');
    } catch (error) {
        console.error('Password reset error:', error);
        showError(getErrorMessage(error.code));
    }
});

// Logout
document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try {
        await signOut(auth);
        showSuccess('Logged out successfully!');
    } catch (error) {
        console.error('Logout error:', error);
        showError('Failed to logout. Please try again.');
    }
});

// Auth State Observer
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in
        authScreen.classList.add('hidden');
        dashboardScreen.classList.remove('hidden');

        // Set user name in dashboard
        const userName = document.getElementById('user-name');
        if (userName) {
            userName.textContent = user.displayName || user.email;
        }

        // Store user info in localStorage
        localStorage.setItem('user', JSON.stringify({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName
        }));
    } else {
        // User is signed out
        authScreen.classList.remove('hidden');
        dashboardScreen.classList.add('hidden');
        localStorage.removeItem('user');
    }
});

// Profile Menu Toggle
document.getElementById('profile-menu-btn')?.addEventListener('click', () => {
    const menu = document.getElementById('profile-menu');
    menu.classList.toggle('hidden');
});

// Close profile menu when clicking outside
document.addEventListener('click', (e) => {
    const menu = document.getElementById('profile-menu');
    const btn = document.getElementById('profile-menu-btn');
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.add('hidden');
    }
});

// Error Messages
function getErrorMessage(errorCode) {
    const errorMessages = {
        'auth/invalid-email': 'Invalid email address.',
        'auth/user-disabled': 'This account has been disabled.',
        'auth/user-not-found': 'No account found with this email.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/email-already-in-use': 'Email already in use.',
        'auth/weak-password': 'Password should be at least 6 characters.',
        'auth/network-request-failed': 'Network error. Please check your connection.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/popup-closed-by-user': 'Sign-in popup was closed.',
        'auth/cancelled-popup-request': 'Sign-in cancelled.'
    };

    return errorMessages[errorCode] || 'An error occurred. Please try again.';
}

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

// Force light mode on initial load
const savedTheme = localStorage.getItem('theme') || 'light';

// Ensure we start in the correct mode
if (savedTheme === 'dark') {
    htmlElement.classList.add('dark');
} else {
    htmlElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
}

// Theme toggle functionality
themeToggle?.addEventListener('click', () => {
    if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        htmlElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
});
