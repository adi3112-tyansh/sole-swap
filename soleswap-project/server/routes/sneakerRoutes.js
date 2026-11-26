const express = require('express');
const router = express.Router();
const sneakerController = require('../controllers/sneakerController');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', sneakerController.getAllSneakers);
router.get('/:id', sneakerController.getSneakerById);

// Protected routes
router.post('/', requireAuth, upload.array('images', 5), sneakerController.createSneaker);
router.put('/:id', requireAuth, sneakerController.updateSneaker);
router.delete('/:id', requireAuth, sneakerController.deleteSneaker);

// Resell route
router.post('/:id/resell', requireAuth, sneakerController.resellSneaker);

// Reviews
router.post('/:id/reviews', requireAuth, sneakerController.addReview);

module.exports = router;
