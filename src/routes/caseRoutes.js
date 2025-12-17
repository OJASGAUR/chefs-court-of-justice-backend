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

router.use(authMiddleware);

router.post('/', roleMiddleware('defendant', 'plaintiff'), submitCase);

router.get('/', getAllCases);

router.patch('/:id/approve', roleMiddleware('judge'), approveCase);

router.patch('/:id/reject', roleMiddleware('judge'), rejectCase);

router.put('/:id', roleMiddleware('judge'), editCase);

router.delete('/:id', roleMiddleware('judge'), deleteCase);

module.exports = router;

