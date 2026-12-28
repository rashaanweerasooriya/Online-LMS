const { COURSE_STATUS } = require('../constants/roles');

const VALID_STATUSES = Object.values(COURSE_STATUS);

const validateOptionalPositiveInt = (value, field, label, errors) => {
  if (value !== undefined && value !== null && value !== '') {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 1) {
      errors.push({ field, message: `${label} must be a positive integer.` });
    }
  }
};

const validateCreateCourse = (req) => {
  const {
    title,
    code,
    price,
    maxEnrollments,
    status,
    categoryId,
    organizationId,
    instructorId,
  } = req.body || {};
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.push({ field: 'title', message: 'Course title must be at least 3 characters long.' });
  }

  if (code !== undefined && code !== '' && (typeof code !== 'string' || code.trim().length < 3)) {
    errors.push({ field: 'code', message: 'Course code must be at least 3 characters long.' });
  }

  if (price !== undefined && price !== null && price !== '') {
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      errors.push({ field: 'price', message: 'Course price must be a non-negative number.' });
    }
  }

  if (maxEnrollments !== undefined && maxEnrollments !== null && maxEnrollments !== '') {
    const parsedMax = Number(maxEnrollments);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      errors.push({
        field: 'maxEnrollments',
        message: 'Max enrollments must be a positive integer.',
      });
    }
  }

  if (status && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  validateOptionalPositiveInt(categoryId, 'categoryId', 'Category ID', errors);
  validateOptionalPositiveInt(organizationId, 'organizationId', 'Organization ID', errors);
  validateOptionalPositiveInt(instructorId, 'instructorId', 'Instructor ID', errors);

  return errors;
};

const validateUpdateCourse = (req) => {
  const {
    title,
    code,
    price,
    maxEnrollments,
    status,
    categoryId,
    organizationId,
    instructorId,
  } = req.body || {};
  const errors = [];

  if (title !== undefined && (typeof title !== 'string' || title.trim().length < 3)) {
    errors.push({ field: 'title', message: 'Course title must be at least 3 characters long.' });
  }

  if (code !== undefined && (typeof code !== 'string' || code.trim().length < 3)) {
    errors.push({ field: 'code', message: 'Course code must be at least 3 characters long.' });
  }

  if (price !== undefined && price !== null && price !== '') {
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      errors.push({ field: 'price', message: 'Course price must be a non-negative number.' });
    }
  }

  if (maxEnrollments !== undefined && maxEnrollments !== null && maxEnrollments !== '') {
    const parsedMax = Number(maxEnrollments);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      errors.push({
        field: 'maxEnrollments',
        message: 'Max enrollments must be a positive integer.',
      });
    }
  }

  if (status !== undefined && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  validateOptionalPositiveInt(categoryId, 'categoryId', 'Category ID', errors);
  validateOptionalPositiveInt(organizationId, 'organizationId', 'Organization ID', errors);
  validateOptionalPositiveInt(instructorId, 'instructorId', 'Instructor ID', errors);

  return errors;
};

const validateUpdateCourseStatus = (req) => {
  const { status } = req.body || {};
  const errors = [];

  if (!status || !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  return errors;
};

const validateAssignInstructor = (req) => {
  const { instructorId } = req.body || {};
  const errors = [];

  if (instructorId === undefined) {
    errors.push({
      field: 'instructorId',
      message: 'Provide an instructorId or null to unassign the instructor.',
    });
    return errors;
  }

  validateOptionalPositiveInt(instructorId, 'instructorId', 'Instructor ID', errors);
  return errors;
};

module.exports = {
  validateCreateCourse,
  validateUpdateCourse,
  validateUpdateCourseStatus,
  validateAssignInstructor,
};