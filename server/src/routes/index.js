const express = require('express');
const mongoose = require('mongoose');
const issueRoutes = require('./issueRoutes');
const noteRoutes = require('./noteRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'ok' : 'unavailable',
    database: databaseConnected ? 'connected' : 'disconnected',
  });
});

router.use('/issues', issueRoutes);
router.use('/notes', noteRoutes);

module.exports = router;
