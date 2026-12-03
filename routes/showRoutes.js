const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/showController');

router.get('/', ctrl.getAllShows);
router.get('/:id', ctrl.getShow);
router.post('/', protect, authorize('admin'), ctrl.createShow);
router.put('/:id', protect, authorize('admin'), ctrl.updateShow);
router.delete('/:id', protect, authorize('admin'), ctrl.deleteShow);

module.exports = router;