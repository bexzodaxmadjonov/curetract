const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../middleware/db');
const { authenticate, adminOnly } = require('../middleware/auth');

// Receptionist can view doctors (to assign patients), admin manages them
router.get('/', authenticate, (req, res) => {
  let doctors = readDB('doctors.json');
  const { q } = req.query;
  if (q) {
    const search = q.toLowerCase();
    doctors = doctors.filter(d =>
      d.name.toLowerCase().includes(search) ||
      d.specialty.toLowerCase().includes(search) ||
      d.department.toLowerCase().includes(search)
    );
  }
  res.json(doctors);
});

router.get('/:id', authenticate, (req, res) => {
  const doctors = readDB('doctors.json');
  const doctor = doctors.find(d => d.id === req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  res.json(doctor);
});

// Admin only — write operations
router.post('/', authenticate, adminOnly, (req, res) => {
  const { name, specialty, department, email, phone } = req.body;
  if (!name || !specialty || !department)
    return res.status(400).json({ message: 'Name, specialty and department are required' });
  const doctors = readDB('doctors.json');
  const newDoctor = { id: uuidv4(), name, specialty, department, email: email || '', phone: phone || '', createdAt: new Date().toISOString() };
  doctors.push(newDoctor);
  writeDB('doctors.json', doctors);
  res.status(201).json(newDoctor);
});

router.put('/:id', authenticate, adminOnly, (req, res) => {
  const doctors = readDB('doctors.json');
  const idx = doctors.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Doctor not found' });
  doctors[idx] = { ...doctors[idx], ...req.body, id: doctors[idx].id, createdAt: doctors[idx].createdAt };
  writeDB('doctors.json', doctors);
  res.json(doctors[idx]);
});

router.delete('/:id', authenticate, adminOnly, (req, res) => {
  let doctors = readDB('doctors.json');
  if (!doctors.find(d => d.id === req.params.id)) return res.status(404).json({ message: 'Doctor not found' });
  const patients = readDB('patients.json');
  writeDB('patients.json', patients.map(p => p.doctorId === req.params.id ? { ...p, doctorId: null } : p));
  writeDB('doctors.json', doctors.filter(d => d.id !== req.params.id));
  res.json({ message: 'Doctor deleted' });
});

module.exports = router;
