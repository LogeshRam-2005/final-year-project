// Data storage using API
let currentUser = null;
let subjects = [];
let teachers = [];
let slots = [];
let timetable = {};
let leaveRequests = [];
let users = [];

// Load data from localStorage
function loadData() {
    subjects = JSON.parse(localStorage.getItem('subjects')) || [
        { id: 1, name: 'Math' },
        { id: 2, name: 'Science' },
        { id: 3, name: 'English' },
        { id: 4, name: 'History' },
        { id: 5, name: 'Geography' }
    ];
    localStorage.setItem('subjects', JSON.stringify(subjects));
    teachers = JSON.parse(localStorage.getItem('teachers')) || [
        { id: 1, name: 'Teacher A' },
        { id: 2, name: 'Teacher B' },
        { id: 3, name: 'Teacher C' }
    ];
    localStorage.setItem('teachers', JSON.stringify(teachers));
    slots = JSON.parse(localStorage.getItem('slots')) || ['9:00-10:00', '10:00-11:00', '11:00-12:00', '1:00-2:00', '2:00-3:00', '3:00-4:00'];
    localStorage.setItem('slots', JSON.stringify(slots));
    timetable = JSON.parse(localStorage.getItem('timetable')) || {};
    leaveRequests = JSON.parse(localStorage.getItem('leaveRequests')) || [];
    users = JSON.parse(localStorage.getItem('users')) || [];
}
loadData();
renderTimetable();

// DOM elements
const appSection = document.getElementById('appSection');
const userInfo = document.getElementById('userInfo');
const timetableBtn = document.getElementById('timetableBtn');
const leaveBtn = document.getElementById('leaveBtn');
const timetableSection = document.getElementById('timetableSection');
const leaveSection = document.getElementById('leaveSection');
const timetableGrid = document.getElementById('timetableGrid');
const subjectList = document.getElementById('subjectList');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const removeSubjectBtn = document.getElementById('removeSubjectBtn');
const addTeacherBtn = document.getElementById('addTeacherBtn');
const addSlotBtn = document.getElementById('addSlotBtn');
const removeSlotBtn = document.getElementById('removeSlotBtn');
const autoGenerateBtn = document.getElementById('autoGenerateBtn');
const newTimetableBtn = document.getElementById('newTimetableBtn');
const exportBtn = document.getElementById('exportBtn');
const leaveRequestForm = document.getElementById('leaveRequestForm');
const leaveList = document.getElementById('leaveList');
const pendingLeaves = document.getElementById('pendingLeaves');
const adminLeave = document.getElementById('adminLeave');

// Set global references
window.appSection = appSection;
window.timetableSection = timetableSection;
window.leaveSection = leaveSection;

// Event listeners
timetableBtn.addEventListener('click', showTimetable);
leaveBtn.addEventListener('click', showLeave);
addSubjectBtn.addEventListener('click', addSubject);
removeSubjectBtn.addEventListener('click', removeSubject);
addTeacherBtn.addEventListener('click', addTeacher);
addSlotBtn.addEventListener('click', addSlot);
removeSlotBtn.addEventListener('click', removeSlot);
autoGenerateBtn.addEventListener('click', autoGenerateTimetable);
newTimetableBtn.addEventListener('click', newTimetable);
exportBtn.addEventListener('click', exportTimetable);
leaveRequestForm.addEventListener('submit', submitLeaveRequest);

// Functions
function showTimetable() {
    timetableSection.style.display = 'block';
    leaveSection.style.display = 'none';
    if (window.currentUser.role === 'student') {
        addSubjectBtn.style.display = 'none';
        removeSubjectBtn.style.display = 'none';
        addTeacherBtn.style.display = 'none';
        addSlotBtn.style.display = 'none';
        autoGenerateBtn.style.display = 'none';
    } else {
        addSubjectBtn.style.display = 'inline';
        removeSubjectBtn.style.display = 'inline';
        addSlotBtn.style.display = 'inline';
        autoGenerateBtn.style.display = 'inline';
        if (window.currentUser.role === 'teacher' || window.currentUser.role === 'admin') {
            addTeacherBtn.style.display = 'none';
        } else {
            addTeacherBtn.style.display = 'inline';
        }
    }
    if (window.currentUser.role === 'teacher') {
        removeSlotBtn.style.display = 'inline';
        newTimetableBtn.style.display = 'inline';
    } else {
        removeSlotBtn.style.display = 'none';
        newTimetableBtn.style.display = 'none';
    }
    renderTimetable();
}

function showLeave() {
    timetableSection.style.display = 'none';
    leaveSection.style.display = 'block';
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

function addSubject() {
    const name = prompt('Enter subject name:');
    if (name) {
        subjects.push({ id: Date.now(), name });
        localStorage.setItem('subjects', JSON.stringify(subjects));
        renderTimetable();
    }
}

function addTeacher() {
    const name = prompt('Enter teacher name:');
    if (name) {
        teachers.push({ id: Date.now(), name });
        localStorage.setItem('teachers', JSON.stringify(teachers));
    }
}

function addSlot() {
    const time = prompt('Enter slot time (e.g., 4:00-5:00):');
    if (time) {
        slots.push(time);
        localStorage.setItem('slots', JSON.stringify(slots));
        renderTimetable();
    }
}

function removeSubject() {
    const name = prompt('Enter subject name to remove:');
    if (name) {
        subjects = subjects.filter(s => s.name !== name);
        localStorage.setItem('subjects', JSON.stringify(subjects));
        renderTimetable();
    }
}

function removeSlot() {
    while (true) {
        const available = slots.join(', ');
        const time = prompt(`Enter slot time to remove (available: ${available}) (cancel or empty to stop):`);
        if (!time) break;
        const trimmedTime = time.trim();
        const slotToRemove = slots.find(s => s.startsWith(trimmedTime));
        if (slotToRemove) {
            slots = slots.filter(s => s !== slotToRemove);
            // Remove timetable assignments for the removed slot
            timetable = Object.fromEntries(Object.entries(timetable).filter(([key]) => !key.includes(slotToRemove)));
            alert(`Removed slot: ${slotToRemove}`);
        } else {
            alert('Slot not found. Try again or cancel.');
        }
    }
    localStorage.setItem('slots', JSON.stringify(slots));
    localStorage.setItem('timetable', JSON.stringify(timetable));
    renderTimetable();
}

function renderTimetable() {
    timetableGrid.innerHTML = '';
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Header
    const timeHeader = document.createElement('div');
    timeHeader.className = 'timetable-slot timetable-header';
    timeHeader.textContent = 'Time';
    timetableGrid.appendChild(timeHeader);
    days.forEach(day => {
        const header = document.createElement('div');
        header.className = 'timetable-slot timetable-header';
        header.textContent = day;
        timetableGrid.appendChild(header);
    });

    // Slots
    slots.forEach(slot => {
        const timeCell = document.createElement('div');
        timeCell.className = 'timetable-slot timetable-time';
        timeCell.textContent = slot;
        timetableGrid.appendChild(timeCell);
        days.forEach(day => {
            const slotDiv = document.createElement('div');
            slotDiv.className = 'timetable-slot';
            slotDiv.dataset.day = day;
            slotDiv.dataset.slot = slot;
            slotDiv.addEventListener('dragover', allowDrop);
            slotDiv.addEventListener('drop', drop);
            const key = `${day}-${slot}`;
            if (timetable[key]) {
                slotDiv.textContent = timetable[key].subject;
                slotDiv.draggable = true;
                slotDiv.addEventListener('dragstart', drag);
            }
            timetableGrid.appendChild(slotDiv);
        });
    });

    // Subject list for dragging
    subjectList.innerHTML = '<h3>Subjects</h3>';
    subjects.forEach(subject => {
        const subjDiv = document.createElement('div');
        subjDiv.className = 'timetable-slot draggable';
        subjDiv.textContent = subject.name;
        subjDiv.dataset.subject = subject.name;
        if (window.currentUser && window.currentUser.role !== 'student') {
            subjDiv.draggable = true;
            subjDiv.addEventListener('dragstart', drag);
        } else {
            subjDiv.draggable = false;
        }
        subjectList.appendChild(subjDiv);
    });
}

function allowDrop(e) {
    e.preventDefault();
}

function drag(e) {
    e.dataTransfer.setData('text', e.target.dataset.subject || e.target.textContent);
}

function drop(e) {
    e.preventDefault();
    if (window.currentUser && window.currentUser.role === 'student') return;
    const subject = e.dataTransfer.getData('text');
    const day = e.target.dataset.day;
    const slot = e.target.dataset.slot;
    if (day && slot && !slot.includes('(Break)') && !slot.includes('(Lunch)')) {
        const key = `${day}-${slot}`;
        timetable[key] = { subject };
        localStorage.setItem('timetable', JSON.stringify(timetable));
        renderTimetable();
    }
}

function autoGenerateTimetable() {
    if (subjects.length === 0) {
        alert('Add subjects first');
        return;
    }
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    slots.forEach(slot => {
        if (!slot.includes('(Break)') && !slot.includes('(Lunch)')) {
            days.forEach(day => {
                const key = `${day}-${slot}`;
                const randomSubject = subjects[Math.floor(Math.random() * subjects.length)];
                timetable[key] = { subject: randomSubject.name };
            });
        }
    });
    localStorage.setItem('timetable', JSON.stringify(timetable));
    renderTimetable();
}

function newTimetable() {
    if (confirm('Are you sure you want to create a new timetable? This will clear the current one.')) {
        timetable = {};
        localStorage.setItem('timetable', JSON.stringify(timetable));
        renderTimetable();
    }
}

function exportTimetable() {
    html2canvas(timetableGrid).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();
        const imgWidth = 210; // A4 width in mm
        const pageHeight = 295; // A4 height in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }

        pdf.save('timetable.pdf');
    });
}

function submitLeaveRequest(e) {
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
    leaveRequests.push(request);
    localStorage.setItem('leaveRequests', JSON.stringify(leaveRequests));
    renderLeaveRequests();
    leaveRequestForm.reset();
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

function updateLeaveStatus(id, status) {
    const req = leaveRequests.find(r => r.id === id);
    if (req) {
        req.status = status;
        localStorage.setItem('leaveRequests', JSON.stringify(leaveRequests));
        renderPendingLeaves();
        renderLeaveRequests();
    }
}

// Make functions global
window.showTimetable = showTimetable;
window.showLeave = showLeave;