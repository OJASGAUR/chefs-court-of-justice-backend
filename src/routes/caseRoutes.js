const express = require('express');
const router = express.Router();
const {
  submitCase,
  getAllCases,
  approveCase,
  rejectCase,
  editCase,
  deleteCase,
} = require('../controllers/caseController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Submit a case (defendant/plaintiff only)
router.post('/', roleMiddleware('defendant', 'plaintiff'), submitCase);

// Get all cases (all authenticated users, filtered by role in controller)
router.get('/', getAllCases);

// Approve a case (judge only)
router.patch('/:id/approve', roleMiddleware('judge'), approveCase);

// Reject a case (judge only)
router.patch('/:id/reject', roleMiddleware('judge'), rejectCase);

// Edit a case (judge only)
router.put('/:id', roleMiddleware('judge'), editCase);

// Delete a case (judge only)
router.delete('/:id', roleMiddleware('judge'), deleteCase);

module.exports = router;

