const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    argumentText: {
      type: String,
      required: true,
    },
    evidenceFile: {
      type: String,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roleType: {
      type: String,
      enum: ['defendant', 'plaintiff'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Case', caseSchema);

