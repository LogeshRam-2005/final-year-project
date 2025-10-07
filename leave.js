// leave.js - Leave module

// Data storage
let leaveRequests = [];

// Load leave requests from API
async function loadLeaveRequests() {
    try {
        const response = await fetch('/api/leaverequests');
        leaveRequests = await response.json();
    } catch (error) {
        console.error('Error loading leave requests:', error);
    }
}
loadLeaveRequests();

// DOM elements
const leaveBtn = document.getElementById('leaveBtn');
const leaveRequestForm = document.getElementById('leaveRequestForm');
const leaveList = document.getElementById('leaveList');
const pendingLeaves = document.getElementById('pendingLeaves');
const adminLeave = document.getElementById('adminLeave');

// Event listeners
leaveBtn.addEventListener('click', showLeave);
leaveRequestForm.addEventListener('submit', submitLeaveRequest);

// Functions
function showLeave() {
    window.timetableSection.style.display = 'none';
    window.leaveSection.style.display = 'block';
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').min = today;
    document.getElementById('endDate').min = today;
    renderLeaveRequests();
    if (window.currentUser.role === 'admin' || window.currentUser.role === 'teacher') {
        adminLeave.style.display = 'block';
        renderPendingLeaves();
    } else {
        adminLeave.style.display = 'none';
    }
}

async function submitLeaveRequest(e) {
    e.preventDefault();
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const reason = document.getElementById('reason').value;
    if (new Date(endDate) < new Date(startDate)) {
        alert('End date must be after start date');
        return;
    }
    const request = {
        id: Date.now(),
        user: window.currentUser.username,
        name: window.currentUser.name,
        startDate,
        endDate,
        reason,
        status: 'pending'
    };
    try {
        const response = await fetch('/api/leaverequests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request)
        });
        if (response.ok) {
            await loadLeaveRequests();
            renderLeaveRequests();
            leaveRequestForm.reset();
        }
    } catch (error) {
        console.error('Error submitting leave request:', error);
    }
}

function renderLeaveRequests() {
    leaveList.innerHTML = '';
    const userRequests = leaveRequests.filter(req => req.user === window.currentUser.username);
    userRequests.forEach(req => {
        const li = document.createElement('li');
        li.textContent = `${req.startDate} to ${req.endDate}: ${req.reason} - ${req.status}`;
        leaveList.appendChild(li);
    });
}

function renderPendingLeaves() {
    pendingLeaves.innerHTML = '';
    let pending = leaveRequests.filter(req => req.status === 'pending');
    if (window.currentUser.role === 'teacher') {
        // Teachers see only student requests
        const studentUsers = window.users.filter(u => u.role === 'student').map(u => u.username);
        pending = pending.filter(req => studentUsers.includes(req.user));
    } else if (window.currentUser.role === 'admin') {
        // Admins see only teacher requests
        const teacherUsers = window.users.filter(u => u.role === 'teacher').map(u => u.username);
        pending = pending.filter(req => teacherUsers.includes(req.user));
    }
    pending.forEach(req => {
        const li = document.createElement('li');
        li.textContent = `${req.name} (${req.user}): ${req.startDate} to ${req.endDate}: ${req.reason}`;
        const approveBtn = document.createElement('button');
        approveBtn.textContent = 'Approve';
        approveBtn.addEventListener('click', () => updateLeaveStatus(req.id, 'approved'));
        const rejectBtn = document.createElement('button');
        rejectBtn.textContent = 'Reject';
        rejectBtn.addEventListener('click', () => updateLeaveStatus(req.id, 'rejected'));
        li.appendChild(approveBtn);
        li.appendChild(rejectBtn);
        pendingLeaves.appendChild(li);
    });
}

async function updateLeaveStatus(id, status) {
    try {
        const response = await fetch(`/api/leaverequests/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        if (response.ok) {
            await loadLeaveRequests();
            renderPendingLeaves();
            renderLeaveRequests();
        }
    } catch (error) {
        console.error('Error updating leave status:', error);
    }
}

// Make function global
window.showLeave = showLeave;