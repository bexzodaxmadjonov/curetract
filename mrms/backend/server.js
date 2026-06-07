const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/diseases', require('./routes/diseases'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', system: 'CareTrack MRMS' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`MRMS Backend running on http://localhost:${PORT}`));
