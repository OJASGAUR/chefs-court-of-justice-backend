const mongoose = require('mongoose');
const Case = require('../models/Case');
const { NotFoundError, ForbiddenError, ValidationError, sendSuccess } = require('../utils/errorHandler');

const submitCase = async (req, res, next) => {
  try {
    const { title, argumentText, evidenceFile, roleType } = req.body;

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

const getAllCases = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'judge') {
      query = {};
    } else if (req.user.role === 'defendant') {
      query = {
        submittedBy: req.user.userId,
        roleType: 'defendant',
      };
    } else if (req.user.role === 'plaintiff') {
      query = {
        submittedBy: req.user.userId,
        roleType: 'plaintiff',
      };
    } else if (req.user.role === 'juror') {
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

const approveCase = async (req, res, next) => {
  try {
    const { id } = req.params;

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

const rejectCase = async (req, res, next) => {
  try {
    const { id } = req.params;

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

const editCase = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, argumentText, evidenceFile, roleType, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ValidationError('Invalid case ID format');
    }

    const caseToEdit = await Case.findById(id);
    if (!caseToEdit) {
      throw new NotFoundError('Case');
    }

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

const deleteCase = async (req, res, next) => {
  try {
    const { id } = req.params;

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

