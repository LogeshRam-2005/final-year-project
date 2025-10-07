// auth.js - Authentication module

// Data storage
let currentUser = null;
let users = [];
window.users = users;

// Load users from API
async function loadUsers() {
    try {
        const response = await fetch('http://localhost:3000/api/users');
        users = await response.json();
        window.users = users;
    } catch (error) {
        console.error('Error loading users:', error);
        // Fallback to default users if API fails
        users = [
            { name: 'Student One', username: 'student1', password: 'pass', role: 'student' },
            { name: 'Teacher One', username: 'teacher1', password: 'pass', role: 'teacher' },
            { name: 'Admin One', username: 'admin', password: 'pass', role: 'admin' }
        ];
        window.users = users;
    }
}
loadUsers();

// DOM elements
const registerSection = document.getElementById('registerSection');
const loginSection = document.getElementById('loginSection');
const registerForm = document.getElementById('registerForm');
const loginForm = document.getElementById('loginForm');
const registerBtn = document.getElementById('registerBtn');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const backToLogin = document.getElementById('backToLogin');
const userInfo = document.getElementById('userInfo');

// Event listeners
registerBtn.addEventListener('click', showRegister);
backToLogin.addEventListener('click', showLogin);
registerForm.addEventListener('submit', handleRegister);
loginForm.addEventListener('submit', handleLogin);
logoutBtn.addEventListener('click', handleLogout);

// Functions
function showRegister() {
    registerSection.style.display = 'block';
    loginSection.style.display = 'none';
}

function showLogin() {
    registerSection.style.display = 'none';
    loginSection.style.display = 'block';
}

async function handleRegister(e) {
    e.preventDefault();
    console.log('Register form submitted');
    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    console.log('Form data:', { name, username, password, role });
    try {
        const response = await fetch('http://localhost:3000/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, username, password, role })
        });
        console.log('Response status:', response.status);
        if (response.ok) {
            alert('Registration successful! Please login.');
            showLogin();
            registerForm.reset();
            await loadUsers(); // Reload users
        } else {
            const error = await response.json();
            console.log('Error response:', error);
            alert(error.error || 'Registration failed');
        }
    } catch (error) {
        console.error('Error registering:', error);
        alert('Registration failed');
    }
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    const user = users.find(u => u.username === username && u.password === password && u.role === role);
    if (user) {
        currentUser = user;
        window.currentUser = currentUser;
        loginSection.style.display = 'none';
        window.appSection.style.display = 'block';
        userInfo.textContent = `Logged in as ${user.username} (${user.role})`;
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline';
        window.showTimetable();
    } else {
        alert('Invalid credentials');
    }
}

function handleLogout() {
    currentUser = null;
    window.currentUser = null;
    window.appSection.style.display = 'none';
    loginSection.style.display = 'block';
    userInfo.textContent = '';
    loginBtn.style.display = 'inline';
    logoutBtn.style.display = 'none';
}

// Make functions global for other modules
window.currentUser = currentUser;
window.showLogin = showLogin;