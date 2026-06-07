const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../middleware/db');
const { authenticate, adminOnly, clinicalOnly } = require('../middleware/auth');

router.get('/', authenticate, (req, res) => {
  let patients = readDB('patients.json');
  const doctors = readDB('doctors.json');
  const { q, doctorId } = req.query;
  if (q) {
    const s = q.toLowerCase();
    patients = patients.filter(p =>
      p.firstName.toLowerCase().includes(s) ||
      p.lastName.toLowerCase().includes(s) ||
      p.email.toLowerCase().includes(s)
    );
  }
  if (doctorId) patients = patients.filter(p => p.doctorId === doctorId);
  res.json(patients.map(p => {
    const doc = doctors.find(d => d.id === p.doctorId);
    return { ...p, doctorName: doc ? doc.name : 'Unassigned' };
  }));
});

router.get('/:id', authenticate, (req, res) => {
  const patients = readDB('patients.json');
  const patient = patients.find(p => p.id === req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  const doctor = readDB('doctors.json').find(d => d.id === patient.doctorId) || null;
  const diseases = readDB('diseases.json').filter(d => d.patientId === patient.id);
  res.json({ ...patient, doctor, diseases });
});

// Admin + Receptionist can register patients
router.post('/', authenticate, (req, res) => {
  if (req.user.role === 'clinician')
    return res.status(403).json({ message: 'Clinicians cannot register new patients' });
  const { firstName, lastName, dob, gender, email, phone, address, doctorId } = req.body;
  if (!firstName || !lastName || !dob)
    return res.status(400).json({ message: 'First name, last name and DOB are required' });
  const patients = readDB('patients.json');
  const newPatient = { id: uuidv4(), firstName, lastName, dob, gender: gender || '', email: email || '', phone: phone || '', address: address || '', doctorId: doctorId || null, createdAt: new Date().toISOString() };
  patients.push(newPatient);
  writeDB('patients.json', patients);
  res.status(201).json(newPatient);
});

// Admin + Clinician can edit patients (not receptionist)
router.put('/:id', authenticate, clinicalOnly, (req, res) => {
  const patients = readDB('patients.json');
  const idx = patients.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Patient not found' });
  patients[idx] = { ...patients[idx], ...req.body, id: patients[idx].id, createdAt: patients[idx].createdAt };
  writeDB('patients.json', patients);
  res.json(patients[idx]);
});

// Admin only
router.delete('/:id', authenticate, adminOnly, (req, res) => {
  let patients = readDB('patients.json');
  if (!patients.find(p => p.id === req.params.id)) return res.status(404).json({ message: 'Patient not found' });
  let diseases = readDB('diseases.json');
  writeDB('diseases.json', diseases.filter(d => d.patientId !== req.params.id));
  writeDB('patients.json', patients.filter(p => p.id !== req.params.id));
  res.json({ message: 'Patient deleted' });
});

module.exports = router;
