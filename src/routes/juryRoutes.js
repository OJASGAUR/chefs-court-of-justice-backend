const express = require('express');
const router = express.Router();
const { submitVote, getCaseResults } = require('../controllers/juryController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Submit a vote (juror only)
router.post('/vote', roleMiddleware('juror'), submitVote);

// Get case results (judge and juror only)
router.get('/results/:caseId', roleMiddleware('judge', 'juror'), getCaseResults);

module.exports = router;

