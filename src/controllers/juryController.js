const mongoose = require('mongoose');
const Vote = require('../models/Vote');
const Case = require('../models/Case');
const { ValidationError, NotFoundError, ForbiddenError, sendSuccess } = require('../utils/errorHandler');

// @desc    Submit a vote for a case
// @route   POST /api/jury/vote
// @access  Private (juror only)
const submitVote = async (req, res, next) => {
  try {
    const { caseId, vote } = req.body;

    // Input validation
    if (!caseId || !vote) {
      throw new ValidationError('CaseId and vote are required');
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      throw new ValidationError('Invalid caseId format');
    }

    // Validate vote value
    if (!['guilty', 'not_guilty'].includes(vote)) {
      throw new ValidationError('Invalid vote. Must be "guilty" or "not_guilty"');
    }

    // Check if case exists and is approved
    const caseToVote = await Case.findById(caseId);
    if (!caseToVote) {
      throw new NotFoundError('Case');
    }

    if (caseToVote.status !== 'approved') {
      throw new ValidationError('Can only vote on approved cases');
    }

    // Check if juror already voted (handled by unique index, but check for better error message)
    const existingVote = await Vote.findOne({
      caseId,
      jurorId: req.user.userId,
    });

    if (existingVote) {
      throw new ValidationError('You have already voted on this case');
    }

    // Create vote
    const newVote = await Vote.create({
      caseId,
      jurorId: req.user.userId,
      vote,
    });

    sendSuccess(res, 201, 'Vote submitted successfully', { vote: newVote });
  } catch (error) {
    if (error.code === 11000) {
      return next(new ValidationError('You have already voted on this case'));
    }
    next(error);
  }
};

// @desc    Get voting results for a case
// @route   GET /api/jury/results/:caseId
// @access  Private
const getCaseResults = async (req, res, next) => {
  try {
    const { caseId } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      throw new ValidationError('Invalid caseId format');
    }

    // Check if case exists
    const caseToCheck = await Case.findById(caseId);
    if (!caseToCheck) {
      throw new NotFoundError('Case');
    }

    // Ownership validation for defendants and plaintiffs
    if (req.user.role === 'defendant' || req.user.role === 'plaintiff') {
      // Only allow if they submitted this case
      if (caseToCheck.submittedBy.toString() !== req.user.userId.toString()) {
        throw new ForbiddenError('You can only view results for your own cases');
      }
    }

    // Get all votes for this case
    const votes = await Vote.find({ caseId }).populate('jurorId', 'name email');

    // Calculate results
    const totalVotes = votes.length;
    const guiltyVotes = votes.filter((v) => v.vote === 'guilty').length;
    const notGuiltyVotes = votes.filter((v) => v.vote === 'not_guilty').length;

    const guiltyPercentage = totalVotes > 0 ? ((guiltyVotes / totalVotes) * 100).toFixed(2) : 0;
    const notGuiltyPercentage = totalVotes > 0 ? ((notGuiltyVotes / totalVotes) * 100).toFixed(2) : 0;

    // Determine verdict (majority rule)
    let verdict = null;
    if (totalVotes > 0) {
      verdict = guiltyVotes > notGuiltyVotes ? 'guilty' : notGuiltyVotes > guiltyVotes ? 'not_guilty' : 'tie';
    }

    sendSuccess(res, 200, 'Case results retrieved successfully', {
      caseId,
      caseTitle: caseToCheck.title,
      totalVotes,
      guiltyVotes,
      notGuiltyVotes,
      guiltyPercentage: parseFloat(guiltyPercentage),
      notGuiltyPercentage: parseFloat(notGuiltyPercentage),
      verdict,
      votes: votes.map((v) => ({
        juror: {
          id: v.jurorId._id,
          name: v.jurorId.name,
          email: v.jurorId.email,
        },
        vote: v.vote,
        votedAt: v.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitVote,
  getCaseResults,
};

