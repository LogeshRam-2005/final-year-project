// timetable.js - Timetable module

// Data storage
let subjects = [];
let teachers = [];
let slots = [];
let timetable = {};

// Load data from API
async function loadTimetableData() {
    try {
        const [subjectsRes, teachersRes, slotsRes, timetableRes] = await Promise.all([
            fetch('/api/subjects'),
            fetch('/api/teachers'),
            fetch('/api/slots'),
            fetch('/api/timetable')
        ]);
        subjects = await subjectsRes.json();
        teachers = await teachersRes.json();
        slots = await slotsRes.json();
        timetable = await timetableRes.json();
        renderTimetable();
    } catch (error) {
        console.error('Error loading timetable data:', error);
    }
}
loadTimetableData();

// DOM elements
const timetableBtn = document.getElementById('timetableBtn');
const timetableGrid = document.getElementById('timetableGrid');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const removeSubjectBtn = document.getElementById('removeSubjectBtn');
const addTeacherBtn = document.getElementById('addTeacherBtn');
const addSlotBtn = document.getElementById('addSlotBtn');
const autoGenerateBtn = document.getElementById('autoGenerateBtn');
const exportBtn = document.getElementById('exportBtn');

// Event listeners
timetableBtn.addEventListener('click', showTimetable);
addSubjectBtn.addEventListener('click', addSubject);
removeSubjectBtn.addEventListener('click', removeSubject);
addTeacherBtn.addEventListener('click', addTeacher);
addSlotBtn.addEventListener('click', addSlot);
autoGenerateBtn.addEventListener('click', autoGenerateTimetable);
exportBtn.addEventListener('click', exportTimetable);

// Functions
function showTimetable() {
    window.timetableSection.style.display = 'block';
    window.leaveSection.style.display = 'none';
    if (window.currentUser && window.currentUser.role === 'student') {
        document.getElementById('timetableControls').style.display = 'none';
    } else {
        document.getElementById('timetableControls').style.display = 'block';
    }
    renderTimetable();
}

async function addSubject() {
    const name = prompt('Enter subject name:');
    if (name) {
        try {
            const response = await fetch('/api/subjects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: Date.now(), name })
            });
            if (response.ok) {
                await loadTimetableData();
            }
        } catch (error) {
            console.error('Error adding subject:', error);
        }
    }
}

async function removeSubject() {
    const name = prompt('Enter subject name to remove:');
    if (name) {
        try {
            const response = await fetch(`/api/subjects/${name}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await loadTimetableData();
            }
        } catch (error) {
            console.error('Error removing subject:', error);
        }
    }
}

async function addTeacher() {
    const name = prompt('Enter teacher name:');
    if (name) {
        try {
            const response = await fetch('/api/teachers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: Date.now(), name })
            });
            if (response.ok) {
                await loadTimetableData();
            }
        } catch (error) {
            console.error('Error adding teacher:', error);
        }
    }
}

async function addSlot() {
    const time = prompt('Enter slot time (e.g., 4:00-5:00):');
    if (time) {
        try {
            const response = await fetch('/api/slots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ time })
            });
            if (response.ok) {
                await loadTimetableData();
            }
        } catch (error) {
            console.error('Error adding slot:', error);
        }
    }
}

function renderTimetable() {
    timetableGrid.innerHTML = '';
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Header row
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

    // Slots rows
    slots.forEach(slot => {
        // Time cell
        const timeCell = document.createElement('div');
        timeCell.className = 'timetable-slot timetable-time';
        timeCell.textContent = slot;
        timetableGrid.appendChild(timeCell);

        // Day cells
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
        if (window.currentUser && window.currentUser.role !== 'student') {
            const subjectList = document.createElement('div');
            subjectList.className = 'subject-list';
            subjectList.innerHTML = '<h3>Subjects</h3>';
            subjects.forEach(subject => {
                const subjDiv = document.createElement('div');
                subjDiv.className = 'timetable-slot draggable';
                subjDiv.textContent = subject.name;
                subjDiv.draggable = true;
                subjDiv.dataset.subject = subject.name;
                subjDiv.addEventListener('dragstart', drag);
                subjectList.appendChild(subjDiv);
            });
            timetableGrid.appendChild(subjectList);
        }
}

function allowDrop(e) {
    e.preventDefault();
}

function drag(e) {
    e.dataTransfer.setData('text', e.target.dataset.subject || e.target.textContent);
}

async function drop(e) {
    e.preventDefault();
    const subject = e.dataTransfer.getData('text');
    const day = e.target.dataset.day;
    const slot = e.target.dataset.slot;
    if (day && slot) {
        try {
            const response = await fetch('/api/timetable', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ day, slot, subject })
            });
            if (response.ok) {
                await loadTimetableData();
            }
        } catch (error) {
            console.error('Error updating timetable:', error);
        }
    }
}

async function autoGenerateTimetable() {
    if (subjects.length === 0) {
        alert('Add subjects first');
        return;
    }
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    try {
        const promises = [];
        slots.forEach(slot => {
            days.forEach(day => {
                const randomSubject = subjects[Math.floor(Math.random() * subjects.length)];
                promises.push(fetch('/api/timetable', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ day, slot, subject: randomSubject.name })
                }));
            });
        });
        await Promise.all(promises);
        await loadTimetableData();
    } catch (error) {
        console.error('Error generating timetable:', error);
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

// Initialize
window.showTimetable = showTimetable;
renderTimetable();