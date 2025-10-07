// main.js - Main initialization

// Check if opened correctly
if (window.location.protocol === 'file:') {
    document.body.innerHTML = '<h1 style="color: red; text-align: center; margin-top: 50px;">Please open this application via <a href="http://localhost:3000/">http://localhost:3000/</a> in your browser.</h1>';
    throw new Error('Application must be served from localhost');
}

// Shared DOM elements
const appSection = document.getElementById('appSection');
const leaveSection = document.getElementById('leaveSection');
const timetableSection = document.getElementById('timetableSection');

// Make them global
window.appSection = appSection;
window.leaveSection = leaveSection;
window.timetableSection = timetableSection;

// Placeholder functions
window.showTimetable = () => {};
window.showLeave = () => {};