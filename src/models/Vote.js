const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
    },
    jurorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vote: {
      type: String,
      enum: ['guilty', 'not_guilty'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one vote per juror per case
voteSchema.index({ caseId: 1, jurorId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);

