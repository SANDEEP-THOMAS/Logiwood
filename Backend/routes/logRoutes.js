const express = require('express');
const router = express.Router();
// const { addLog } = require('../controllers/logController');
const upload = require('../config/cloudinary'); // Import our new middleware

const { protect } = require('../middleware/authMiddleware');

const { addLog, generateQuote, getLogs } = require('../controllers/logController');

// POST request to add a log, now with 'upload.single()'
// 'image' is the exact field name we will use in Postman/React
router.post('/', protect , upload.single('image'), addLog);
// POST request to generate a PDF quote
router.post('/quote', protect ,  generateQuote);

// get 
router.get('/', getLogs);

module.exports = router;