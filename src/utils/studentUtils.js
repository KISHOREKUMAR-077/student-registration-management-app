const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_CHARS_REGEX = /^[+\d\s()-]+$/;

/**
 * Generates a unique student ID in the format STU-YYYY-NNN.
 * Scans existing IDs to avoid collisions even if records are out of sequence.
 * @param {Array<{ id: string }>} existingStudents
 * @returns {string}
 */
export function generateUniqueStudentId(existingStudents = []) {
  const year = new Date().getFullYear();
  const prefix = `STU-${year}-`;
  const existingIds = new Set(existingStudents.map((student) => student.id));

  let maxSequence = 0;
  for (const student of existingStudents) {
    if (typeof student.id === 'string' && student.id.startsWith(prefix)) {
      const numericPart = Number.parseInt(student.id.slice(prefix.length), 10);
      if (!Number.isNaN(numericPart) && numericPart > maxSequence) {
        maxSequence = numericPart;
      }
    }
  }

  let nextSequence = maxSequence + 1;
  let candidateId = `${prefix}${String(nextSequence).padStart(3, '0')}`;
  while (existingIds.has(candidateId)) {
    nextSequence += 1;
    candidateId = `${prefix}${String(nextSequence).padStart(3, '0')}`;
  }

  return candidateId;
}

/**
 * Validates all student registration/edit form fields and returns a field-keyed error map.
 * Pass editingStudentId when editing so the current student's own email is allowed.
 * @param {Record<string, string>} formData
 * @param {Array<{ id: string, email: string }>} existingStudents
 * @param {string | null} editingStudentId
 * @returns {Record<string, string>}
 */
export function validateStudentForm(formData, existingStudents = [], editingStudentId = null) {
  const errors = {};

  const name = (formData.name || '').trim();
  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  const email = (formData.email || '').trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address (e.g., name@domain.com).';
  } else {
    const isDuplicate = existingStudents.some(
      (student) =>
        student.id !== editingStudentId &&
        (student.email || '').trim().toLowerCase() === email.toLowerCase()
    );
    if (isDuplicate) {
      errors.email = 'A student with this email address is already registered.';
    }
  }

  const phone = (formData.phone || '').trim();
  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (
    !PHONE_ALLOWED_CHARS_REGEX.test(phone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = 'Please enter a valid phone number containing 10 to 15 digits.';
  }

  if (!formData.gender) {
    errors.gender = 'Please select a gender.';
  }

  if (!formData.dob) {
    errors.dob = 'Date of birth is required.';
  } else {
    const birthDate = new Date(`${formData.dob}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(birthDate.getTime())) {
      errors.dob = 'Please enter a valid date of birth.';
    } else if (birthDate >= today) {
      errors.dob = 'Date of birth must be in the past.';
    } else {
      const minAgeCutoff = new Date(
        today.getFullYear() - 14,
        today.getMonth(),
        today.getDate()
      );
      if (birthDate > minAgeCutoff) {
        errors.dob = 'Student must be at least 14 years old.';
      }
    }
  }

  if (!formData.department) {
    errors.department = 'Please select a department.';
  }

  if (!formData.year) {
    errors.year = 'Please select an academic year.';
  }

  const address = (formData.address || '').trim();
  if (!address) {
    errors.address = 'Address is required.';
  } else if (address.length < 5) {
    errors.address = 'Please enter a complete address (at least 5 characters).';
  }

  return errors;
}

/**
 * Filters students by name, email, or student ID (case-insensitive).
 * @param {Array<object>} students
 * @param {string} searchQuery
 * @returns {Array<object>}
 */
export function filterStudents(students = [], searchQuery = '') {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  if (!normalizedQuery) {
    return students;
  }

  return students.filter((student) =>
    [student.id, student.name, student.email]
      .filter(Boolean)
      .some((field) => field.toLowerCase().includes(normalizedQuery))
  );
}

/**
 * Adds a new student record if its ID does not already exist.
 * @param {Array<object>} students
 * @param {object} newStudent
 * @returns {Array<object>}
 */
export function createStudentRecord(students, newStudent) {
  if (students.some((student) => student.id === newStudent.id)) {
    return students;
  }
  return [newStudent, ...students];
}

/**
 * Updates an existing student record in-place without creating duplicates.
 * @param {Array<object>} students
 * @param {object} updatedStudent
 * @returns {Array<object>}
 */
export function updateStudentRecord(students, updatedStudent) {
  return students.map((student) =>
    student.id === updatedStudent.id ? { ...student, ...updatedStudent } : student
  );
}

/**
 * Removes a student record by student ID.
 * @param {Array<object>} students
 * @param {string} studentId
 * @returns {Array<object>}
 */
export function deleteStudentRecord(students, studentId) {
  return students.filter((student) => student.id !== studentId);
}
