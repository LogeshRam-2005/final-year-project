const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/college_project', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Schemas
const userSchema = new mongoose.Schema({
  name: String,
  username: String,
  password: String,
  role: String
});

const subjectSchema = new mongoose.Schema({
  id: Number,
  name: String
});

const teacherSchema = new mongoose.Schema({
  id: Number,
  name: String
});

const slotSchema = new mongoose.Schema({
  time: String
});

const timetableEntrySchema = new mongoose.Schema({
  day: String,
  slot: String,
  subject: String
});

const leaveRequestSchema = new mongoose.Schema({
  id: Number,
  user: String,
  name: String,
  startDate: String,
  endDate: String,
  reason: String,
  status: String
});

// Models
const User = mongoose.model('User', userSchema);
const Subject = mongoose.model('Subject', subjectSchema);
const Teacher = mongoose.model('Teacher', teacherSchema);
const Slot = mongoose.model('Slot', slotSchema);
const TimetableEntry = mongoose.model('TimetableEntry', timetableEntrySchema);
const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);

// Seed initial data
async function seedData() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const initialUsers = [
      { name: 'Student One', username: 'student1', password: 'pass', role: 'student' },
      { name: 'Teacher One', username: 'teacher1', password: 'pass', role: 'teacher' },
      { name: 'Admin One', username: 'admin', password: 'pass', role: 'admin' }
    ];
    await User.insertMany(initialUsers);
    console.log('Initial users seeded');
  }

  const slotCount = await Slot.countDocuments();
  if (slotCount === 0) {
    const initialSlots = [
      '9:00-10:00', '10:00-11:00', '11:00-12:00', '1:00-2:00', '2:00-3:00', '3:00-4:00'
    ];
    await Slot.insertMany(initialSlots.map(time => ({ time })));
    console.log('Initial slots seeded');
  }

  const subjectCount = await Subject.countDocuments();
  if (subjectCount === 0) {
    const initialSubjects = [
      { id: 1, name: 'Math' },
      { id: 2, name: 'Science' },
      { id: 3, name: 'English' },
      { id: 4, name: 'History' },
      { id: 5, name: 'Geography' }
    ];
    await Subject.insertMany(initialSubjects);
    console.log('Initial subjects seeded');
  }

  const teacherCount = await Teacher.countDocuments();
  if (teacherCount === 0) {
    const initialTeachers = [
      { id: 1, name: 'Teacher A' },
      { id: 2, name: 'Teacher B' },
      { id: 3, name: 'Teacher C' }
    ];
    await Teacher.insertMany(initialTeachers);
    console.log('Initial teachers seeded');
  }
}

seedData();

// API Routes

// Users
app.get('/api/users', async (req, res) => {
  console.log('GET /api/users called');
  try {
    const users = await User.find();
    console.log('Users found:', users.length);
    res.json(users);
  } catch (err) {
    console.error('Error in GET /api/users:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', async (req, res) => {
  console.log('POST /api/users called with body:', req.body);
  try {
    const { username } = req.body;
    const existingUser = await User.findOne({ username });
    console.log('Existing user check:', existingUser ? 'exists' : 'not exists');
    if (existingUser) {
      console.log('Username already exists');
      return res.status(400).json({ error: 'Username already exists' });
    }
    const user = new User(req.body);
    await user.save();
    console.log('User saved:', user);
    res.json(user);
  } catch (err) {
    console.error('Error in POST /api/users:', err);
    res.status(500).json({ error: err.message });
  }
});

// Subjects
app.get('/api/subjects', async (req, res) => {
  try {
    const subjects = await Subject.find();
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/subjects', async (req, res) => {
  try {
    const subject = new Subject(req.body);
    await subject.save();
    res.json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/subjects/:name', async (req, res) => {
  try {
    await Subject.deleteOne({ name: req.params.name });
    res.json({ message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Teachers
app.get('/api/teachers', async (req, res) => {
  try {
    const teachers = await Teacher.find();
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/teachers', async (req, res) => {
  try {
    const teacher = new Teacher(req.body);
    await teacher.save();
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Slots
app.get('/api/slots', async (req, res) => {
  try {
    const slots = await Slot.find();
    res.json(slots.map(s => s.time));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/slots', async (req, res) => {
  try {
    const slot = new Slot({ time: req.body.time });
    await slot.save();
    res.json(slot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Timetable
app.get('/api/timetable', async (req, res) => {
  try {
    const entries = await TimetableEntry.find();
    const timetable = {};
    entries.forEach(entry => {
      timetable[`${entry.day}-${entry.slot}`] = { subject: entry.subject };
    });
    res.json(timetable);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/timetable', async (req, res) => {
  try {
    const { day, slot, subject } = req.body;
    await TimetableEntry.findOneAndUpdate(
      { day, slot },
      { subject },
      { upsert: true, new: true }
    );
    res.json({ message: 'Timetable updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/timetable', async (req, res) => {
  try {
    await TimetableEntry.deleteMany({});
    res.json({ message: 'Timetable cleared' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete slot
app.delete('/api/slots/:time', async (req, res) => {
  try {
    await Slot.deleteOne({ time: req.params.time });
    res.json({ message: 'Slot deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Leave Requests
app.get('/api/leaverequests', async (req, res) => {
  try {
    const requests = await LeaveRequest.find();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/leaverequests', async (req, res) => {
  try {
    const request = new LeaveRequest(req.body);
    await request.save();
    res.json(request);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/leaverequests/:id', async (req, res) => {
  try {
    const { status } = req.body;
    await LeaveRequest.findOneAndUpdate({ id: req.params.id }, { status });
    res.json({ message: 'Leave request updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});