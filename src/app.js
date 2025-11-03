const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const adRoutes = require('./routes/ads');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/ads', adRoutes);

app.get('/', (req, res) => res.json({ ok: true, version: '1.0.0' }));

module.exports = app;
