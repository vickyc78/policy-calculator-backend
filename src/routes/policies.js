const express = require('express');
const router = express.Router();
const controller = require('../controllers/policyController');

router.post('/calculate', controller.calculatePolicy);
router.post('/save', controller.savePolicy);
router.post('/upload', controller.uploadBatch); // async job stub
router.get('/job/:jobId', controller.getJobStatus);

module.exports = router;
