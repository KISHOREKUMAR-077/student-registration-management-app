const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const STUDENTS_ENDPOINT = `${API_BASE_URL}/api/students`;

/**
 * Maps a MySQL student row returned by the backend into the frontend model.
 * @param {object} student
 * @returns {object}
 */
export function mapBackendToFrontend(student) {
  return {
    id: student.id, // Numeric database ID
    studentId: student.student_id,
    name: student.full_name,
    email: student.email,
    phone: student.phone,
    gender: student.gender,
    department: student.department,
    year: student.academic_year,
    address: student.address,
    createdAt: student.created_at,
    updatedAt: student.updated_at,
  };
}

/**
 * Maps a frontend student form/model object into the backend API request payload.
 * @param {object} student
 * @returns {object}
 */
export function mapFrontendToBackend(student) {
  return {
    student_id: (student.studentId || '').trim(),
    full_name: (student.name || '').trim(),
    email: (student.email || '').trim(),
    phone: (student.phone || '').trim(),
    gender: student.gender || null,
    department: student.department || null,
    academic_year: student.year || null,
    address: (student.address || '').trim() || null,
  };
}

async function apiRequest(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      `Unable to connect to the backend server at ${API_BASE_URL}. Please ensure the Express server is running.`
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed with status ${response.status}.`);
  }

  return payload;
}

export async function fetchStudents() {
  const payload = await apiRequest(STUDENTS_ENDPOINT);
  return Array.isArray(payload?.data) ? payload.data.map(mapBackendToFrontend) : [];
}

export async function fetchStudentById(id) {
  const payload = await apiRequest(`${STUDENTS_ENDPOINT}/${id}`);
  return mapBackendToFrontend(payload.data);
}

export async function createStudent(student) {
  const payload = await apiRequest(STUDENTS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(mapFrontendToBackend(student)),
  });
  return mapBackendToFrontend(payload.data);
}

export async function updateStudent(id, student) {
  const payload = await apiRequest(`${STUDENTS_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(mapFrontendToBackend(student)),
  });
  return mapBackendToFrontend(payload.data);
}

export async function deleteStudent(id) {
  return apiRequest(`${STUDENTS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
}
