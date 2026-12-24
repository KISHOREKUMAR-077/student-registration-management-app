import { getStoredToken } from './authApi';
import { mapBackendToFrontend } from './studentApi';

const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

function getAuthHeaders() {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function mapDocumentFromBackend(doc) {
  return {
    id: doc.id,
    studentId: doc.student_id,
    studentCode: doc.student_code || null,
    studentName: doc.student_name || null,
    studentDepartment: doc.student_department || null,
    category: doc.document_category,
    type: doc.document_type,
    title: doc.document_title,
    description: doc.description || '',
    status: doc.document_status || 'Uploaded',
    originalFilename: doc.original_filename,
    mimeType: doc.mime_type,
    fileSize: doc.file_size,
    uploadedAt: doc.uploaded_at,
    updatedAt: doc.updated_at,
  };
}

async function documentRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...getAuthHeaders(),
        ...(options.headers || {}),
      },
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
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

function uploadWithProgress({ method, path, formData, onProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `${API_BASE_URL}${path}`);

    const token = getStoredToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      let payload = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = null;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload);
      } else {
        const error = new Error(
          payload?.message || `Upload failed with status ${xhr.status}.`
        );
        error.status = xhr.status;
        reject(error);
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          `Unable to connect to the backend server at ${API_BASE_URL}.`
        )
      );
    };

    xhr.send(formData);
  });
}

export async function fetchDocumentStats() {
  const payload = await documentRequest('/api/documents/stats');
  return payload.data;
}

export async function fetchAllDocuments(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.status) params.set('status', filters.status);
  if (filters.studentId) params.set('studentId', String(filters.studentId));
  if (filters.search) params.set('search', filters.search);

  const query = params.toString();
  const payload = await documentRequest(`/api/documents${query ? `?${query}` : ''}`);
  return Array.isArray(payload?.data) ? payload.data.map(mapDocumentFromBackend) : [];
}

export async function fetchStudentDocuments(studentId, filters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.status) params.set('status', filters.status);
  if (filters.search) params.set('search', filters.search);

  const query = params.toString();
  const payload = await documentRequest(
    `/api/students/${studentId}/documents${query ? `?${query}` : ''}`
  );

  return {
    student: payload.student ? mapBackendToFrontend(payload.student) : null,
    summary: payload.summary,
    documents: Array.isArray(payload?.data)
      ? payload.data.map(mapDocumentFromBackend)
      : [],
  };
}

export async function uploadStudentDocuments(
  studentId,
  { files, category, type, title, description, status },
  onProgress
) {
  const formData = new FormData();
  formData.append('document_category', category);
  formData.append('document_type', type);
  formData.append('document_title', title);
  if (description) formData.append('description', description);
  if (status) formData.append('document_status', status);

  for (const file of files) {
    formData.append('files', file);
  }

  const payload = await uploadWithProgress({
    method: 'POST',
    path: `/api/students/${studentId}/documents`,
    formData,
    onProgress,
  });

  const items = Array.isArray(payload.items)
    ? payload.items
    : payload.data
      ? [payload.data]
      : [];

  return {
    message: payload.message,
    documents: items.map(mapDocumentFromBackend),
  };
}

export async function getDocumentDetails(documentId) {
  const payload = await documentRequest(`/api/documents/${documentId}`);
  return mapDocumentFromBackend(payload.data);
}

async function fetchDocumentBlob(path) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        ...getAuthHeaders(),
      },
    });
  } catch {
    throw new Error(
      `Unable to connect to the backend server at ${API_BASE_URL}. Please ensure the Express server is running.`
    );
  }

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/i);

  return {
    blob,
    filename: match ? match[1] : null,
  };
}

export async function fetchDocumentViewBlobUrl(documentId) {
  const { blob } = await fetchDocumentBlob(`/api/documents/${documentId}/view`);
  return URL.createObjectURL(blob);
}

export async function downloadDocumentFile(documentId, fallbackFilename = 'document') {
  const { blob, filename } = await fetchDocumentBlob(
    `/api/documents/${documentId}/download`
  );
  const blobUrl = URL.createObjectURL(blob);

  try {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename || fallbackFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 1000);
  }
}

export async function replaceOrUpdateDocument(
  documentId,
  { file, category, type, title, description, status },
  onProgress
) {
  const formData = new FormData();
  if (category) formData.append('document_category', category);
  if (type) formData.append('document_type', type);
  if (title) formData.append('document_title', title);
  if (description !== undefined) formData.append('description', description);
  if (status) formData.append('document_status', status);
  if (file) formData.append('file', file);

  const payload = await uploadWithProgress({
    method: 'PUT',
    path: `/api/documents/${documentId}`,
    formData,
    onProgress,
  });

  return {
    message: payload.message,
    document: mapDocumentFromBackend(payload.data),
  };
}

export async function deleteDocumentRecord(documentId) {
  return documentRequest(`/api/documents/${documentId}`, {
    method: 'DELETE',
  });
}
