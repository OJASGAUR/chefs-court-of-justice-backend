const mongoose = require('mongoose');
const Vote = require('../models/Vote');
const Case = require('../models/Case');
const { ValidationError, NotFoundError, ForbiddenError, sendSuccess } = require('../utils/errorHandler');

const submitVote = async (req, res, next) => {
  try {
    const { caseId, vote } = req.body;

    if (!caseId || !vote) {
      throw new ValidationError('CaseId and vote are required');
    }

    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      throw new ValidationError('Invalid caseId format');
    }

    if (!['guilty', 'not_guilty'].includes(vote)) {
      throw new ValidationError('Invalid vote. Must be "guilty" or "not_guilty"');
    }

    const caseToVote = await Case.findById(caseId);
    if (!caseToVote) {
      throw new NotFoundError('Case');
    }

    if (caseToVote.status !== 'approved') {
      throw new ValidationError('Can only vote on approved cases');
    }

    const existingVote = await Vote.findOne({
      caseId,
      jurorId: req.user.userId,
    });

    if (existingVote) {
      throw new ValidationError('You have already voted on this case');
    }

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

const getCaseResults = async (req, res, next) => {
  try {
    const { caseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      throw new ValidationError('Invalid caseId format');
    }

    const caseToCheck = await Case.findById(caseId);
    if (!caseToCheck) {
      throw new NotFoundError('Case');
    }

    if (req.user.role === 'defendant' || req.user.role === 'plaintiff') {
      if (caseToCheck.submittedBy.toString() !== req.user.userId.toString()) {
        throw new ForbiddenError('You can only view results for your own cases');
      }
    }

    const votes = await Vote.find({ caseId }).populate('jurorId', 'name email');

    const totalVotes = votes.length;
    const guiltyVotes = votes.filter((v) => v.vote === 'guilty').length;
    const notGuiltyVotes = votes.filter((v) => v.vote === 'not_guilty').length;

    const guiltyPercentage = totalVotes > 0 ? ((guiltyVotes / totalVotes) * 100).toFixed(2) : 0;
    const notGuiltyPercentage = totalVotes > 0 ? ((notGuiltyVotes / totalVotes) * 100).toFixed(2) : 0;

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

