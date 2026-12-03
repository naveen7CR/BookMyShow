const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/bookingController');

router.post('/', protect, ctrl.bookTicket);
router.get('/my', protect, ctrl.myBookings);

module.exports = router;