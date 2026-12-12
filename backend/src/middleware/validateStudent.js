const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_DIGIT_REGEX = /\d/g;

const FIELD_LIMITS = {
  student_id: 30,
  full_name: 100,
  email: 100,
  phone: 15,
  gender: 20,
  department: 100,
  academic_year: 30,
};

/**
 * Safely trims string values; returns empty string for non-strings or nullish values.
 */
const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');

/**
 * Validates that the :id route parameter is a positive integer.
 */
const validateStudentIdParam = (req, res, next) => {
  const { id } = req.params;

  if (!/^\d+$/.test(id) || Number(id) <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid student ID parameter. It must be a positive integer.',
    });
  }

  req.studentRecordId = Number(id);
  next();
};

/**
 * Validates and sanitizes the request body for creating or updating a student.
 */
const validateStudentBody = (req, res, next) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};

  const student_id = cleanString(body.student_id);
  const full_name = cleanString(body.full_name);
  const email = cleanString(body.email).toLowerCase();
  const phone = cleanString(body.phone);
  const gender = cleanString(body.gender) || null;
  const department = cleanString(body.department) || null;
  const academic_year = cleanString(body.academic_year) || null;
  const address = cleanString(body.address) || null;

  const missingFields = [];
  if (!student_id) missingFields.push('student_id');
  if (!full_name) missingFields.push('full_name');
  if (!email) missingFields.push('email');
  if (!phone) missingFields.push('phone');

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Missing required fields: ${missingFields.join(', ')}`,
      missingFields,
    });
  }

  const errors = [];

  if (!EMAIL_REGEX.test(email)) {
    errors.push('Invalid email address format.');
  }

  const phoneDigits = phone.match(PHONE_DIGIT_REGEX) || [];
  if (phoneDigits.length < 7) {
    errors.push('Phone number must contain at least 7 digits.');
  }

  const fieldsToCheck = {
    student_id,
    full_name,
    email,
    phone,
    gender,
    department,
    academic_year,
  };

  for (const [field, maxLen] of Object.entries(FIELD_LIMITS)) {
    const val = fieldsToCheck[field];
    if (val && val.length > maxLen) {
      errors.push(`${field} must not exceed ${maxLen} characters.`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  req.validatedStudent = {
    student_id,
    full_name,
    email,
    phone,
    gender,
    department,
    academic_year,
    address,
  };

  next();
};

module.exports = {
  validateStudentIdParam,
  validateStudentBody,
};
