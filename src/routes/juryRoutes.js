const express = require('express');
const router = express.Router();
const { submitVote, getCaseResults } = require('../controllers/juryController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.use(authMiddleware);

router.post('/vote', roleMiddleware('juror'), submitVote);

router.get('/results/:caseId', getCaseResults);

module.exports = router;

