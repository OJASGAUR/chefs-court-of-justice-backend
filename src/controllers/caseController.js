const mongoose = require('mongoose');
const Case = require('../models/Case');
const { NotFoundError, ForbiddenError, ValidationError, sendSuccess } = require('../utils/errorHandler');

// @desc    Submit a new case
// @route   POST /api/cases
// @access  Private (defendant/plaintiff only)
const submitCase = async (req, res, next) => {
  try {
    const { title, argumentText, evidenceFile, roleType } = req.body;

    // Input validation
    if (!title || !argumentText || !roleType) {
      throw new ValidationError('Title, argumentText, and roleType are required');
    }

    if (typeof title !== 'string' || title.trim().length === 0) {
      throw new ValidationError('Title must be a non-empty string');
    }

    if (typeof argumentText !== 'string' || argumentText.trim().length === 0) {
      throw new ValidationError('Argument text must be a non-empty string');
    }

    const validRoleTypes = ['defendant', 'plaintiff'];
    if (!validRoleTypes.includes(roleType)) {
      throw new ValidationError(`RoleType must be one of: ${validRoleTypes.join(', ')}`);
    }

    // Validate roleType matches user's role
    if (req.user.role !== roleType && req.user.role !== 'defendant' && req.user.role !== 'plaintiff') {
      throw new ForbiddenError('Only defendants and plaintiffs can submit cases');
    }

    const newCase = await Case.create({
      title,
      argumentText,
      evidenceFile,
      submittedBy: req.user.userId,
      roleType,
      status: 'pending',
    });

    sendSuccess(res, 201, 'Case submitted successfully', { case: newCase });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all cases with role-based filtering
// @route   GET /api/cases
// @access  Private
const getAllCases = async (req, res, next) => {
  try {
    let query = {};

    // Role-based filtering
    if (req.user.role === 'judge') {
      // Judge sees all cases
      query = {};
    } else if (req.user.role === 'defendant') {
      // Defendant sees only their cases with roleType 'defendant'
      query = {
        submittedBy: req.user.userId,
        roleType: 'defendant',
      };
    } else if (req.user.role === 'plaintiff') {
      // Plaintiff sees only their cases with roleType 'plaintiff'
      query = {
        submittedBy: req.user.userId,
        roleType: 'plaintiff',
      };
    } else if (req.user.role === 'juror') {
      // Juror sees only approved cases
      query = {
        status: 'approved',
      };
    }

    const cases = await Case.find(query).populate('submittedBy', 'name email role').sort({ createdAt: -1 });

    sendSuccess(res, 200, 'Cases retrieved successfully', {
      count: cases.length,
      cases,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a case
// @route   PATCH /api/cases/:id/approve
// @access  Private (judge only)
const approveCase = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError('Invalid case ID format');
    }

    const caseToApprove = await Case.findById(id);
    if (!caseToApprove) {
      throw new NotFoundError('Case');
    }

    caseToApprove.status = 'approved';
    await caseToApprove.save();

    sendSuccess(res, 200, 'Case approved successfully', { case: caseToApprove });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a case
// @route   PATCH /api/cases/:id/reject
// @access  Private (judge only)
const rejectCase = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError('Invalid case ID format');
    }

    const caseToReject = await Case.findById(id);
    if (!caseToReject) {
      throw new NotFoundError('Case');
    }

    caseToReject.status = 'rejected';
    await caseToReject.save();

    sendSuccess(res, 200, 'Case rejected successfully', { case: caseToReject });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit a case
// @route   PUT /api/cases/:id
// @access  Private (judge only)
const editCase = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, argumentText, evidenceFile, roleType, status } = req.body;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError('Invalid case ID format');
    }

    const caseToEdit = await Case.findById(id);
    if (!caseToEdit) {
      throw new NotFoundError('Case');
    }

    // Validate and update fields
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        throw new ValidationError('Title must be a non-empty string');
      }
      caseToEdit.title = title.trim();
    }

    if (argumentText !== undefined) {
      if (typeof argumentText !== 'string' || argumentText.trim().length === 0) {
        throw new ValidationError('Argument text must be a non-empty string');
      }
      caseToEdit.argumentText = argumentText.trim();
    }

    if (evidenceFile !== undefined) {
      caseToEdit.evidenceFile = evidenceFile;
    }

    if (roleType !== undefined) {
      const validRoleTypes = ['defendant', 'plaintiff'];
      if (!validRoleTypes.includes(roleType)) {
        throw new ValidationError(`RoleType must be one of: ${validRoleTypes.join(', ')}`);
      }
      caseToEdit.roleType = roleType;
    }

    if (status !== undefined) {
      const validStatuses = ['pending', 'approved', 'rejected'];
      if (!validStatuses.includes(status)) {
        throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`);
      }
      caseToEdit.status = status;
    }

    await caseToEdit.save();

    sendSuccess(res, 200, 'Case updated successfully', { case: caseToEdit });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a case
// @route   DELETE /api/cases/:id
// @access  Private (judge only)
const deleteCase = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError('Invalid case ID format');
    }

    const caseToDelete = await Case.findById(id);
    if (!caseToDelete) {
      throw new NotFoundError('Case');
    }

    await Case.findByIdAndDelete(id);

    sendSuccess(res, 200, 'Case deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitCase,
  getAllCases,
  approveCase,
  rejectCase,
  editCase,
  deleteCase,
};

