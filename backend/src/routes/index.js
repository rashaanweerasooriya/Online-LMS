const express = require('express');
const { sendSuccess } = require('../utils/apiResponse');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const studentRoutes = require('./studentRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  return sendSuccess(
    res,
    { status: 'UP', timestamp: new Date().toISOString() },
    'Online-LMS API is running'
  );
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/student', studentRoutes);

module.exports = router;