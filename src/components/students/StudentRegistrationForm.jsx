import { useState } from 'react';
import { Save, UserPlus } from 'lucide-react';
import {
  ACADEMIC_YEAR_OPTIONS,
  DEPARTMENT_OPTIONS,
  GENDER_OPTIONS,
} from '../../constants/studentOptions';
import { generateUniqueStudentId, validateStudentForm } from '../../utils/studentUtils';
import { Alert, Button, Input, Select, Textarea } from '../common';
import './StudentRegistrationForm.css';

const INITIAL_FORM_DATA = {
  name: '',
  email: '',
  phone: '',
  gender: '',
  department: '',
  year: '',
  address: '',
};

function buildFormState(student) {
  if (!student) {
    return INITIAL_FORM_DATA;
  }

  return {
    name: student.name || '',
    email: student.email || '',
    phone: student.phone || '',
    gender: student.gender || '',
    department: student.department || '',
    year: student.year || '',
    address: student.address || '',
  };
}

/**
 * Controlled student form supporting both new registration and editing existing records.
 */
export function StudentRegistrationForm({
  existingStudents = [],
  initialStudent = null,
  onRegisterStudent,
  onUpdateStudent,
  onCancel,
}) {
  const isEditMode = Boolean(initialStudent);
  const [formData, setFormData] = useState(() => buildFormState(initialStudent));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);

  const studentId = isEditMode
    ? initialStudent.studentId || initialStudent.id
    : generateUniqueStudentId(existingStudents);
  const hasErrors = Object.keys(errors).length > 0;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[name];
        return nextErrors;
      });
    }
  };

  const handleCancel = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setSubmitError(null);
    setSuccessInfo(null);
    onCancel?.();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateStudentForm(
      formData,
      existingStudents,
      isEditMode ? initialStudent.id : null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSuccessInfo(null);
      window.scrollTo?.({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditMode) {
        const updatedStudent = {
          id: initialStudent.id,
          studentId,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          gender: formData.gender,
          department: formData.department,
          year: formData.year,
          address: formData.address.trim(),
        };

        await onUpdateStudent?.(updatedStudent);
        return;
      }

      const newStudent = {
        studentId,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        department: formData.department,
        year: formData.year,
        address: formData.address.trim(),
      };

      const savedStudent = await onRegisterStudent?.(newStudent);
      setFormData(INITIAL_FORM_DATA);
      setErrors({});
      setSuccessInfo({
        id: savedStudent?.studentId || newStudent.studentId,
        name: savedStudent?.name || newStudent.name,
      });
      window.scrollTo?.({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(error.message || 'Failed to save student record.');
      setSuccessInfo(null);
      window.scrollTo?.({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="registration-form" onSubmit={handleSubmit} noValidate>
      {successInfo && (
        <Alert
          variant="success"
          title="Student registered successfully"
          message={`${successInfo.name} (${successInfo.id}) has been saved to MySQL.`}
          onClose={() => setSuccessInfo(null)}
        />
      )}

      {submitError && (
        <Alert
          variant="error"
          title="Unable to save student"
          message={submitError}
          onClose={() => setSubmitError(null)}
        />
      )}

      {hasErrors && (
        <Alert
          variant="error"
          title="Please fix the highlighted fields"
          message="Some required details are missing or invalid."
        />
      )}

      <div className="registration-form__section">
        <div className="registration-form__section-head">
          <h3>Identity & Contact Information</h3>
          <p>Core identification and communication details for the student record.</p>
        </div>

        <div className="registration-form__grid">
          <Input
            name="studentId"
            label="Student ID"
            value={studentId}
            readOnly
            hint={
              isEditMode
                ? 'Student ID is fixed for existing records'
                : 'Automatically generated and guaranteed unique'
            }
          />

          <Input
            name="name"
            label="Full Name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Aarav Sharma"
            required
            error={errors.name}
          />

          <Input
            name="email"
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g., aarav.sharma@edumanage.edu"
            required
            error={errors.email}
          />

          <Input
            name="phone"
            label="Phone Number"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="e.g., +91 98765 43210"
            required
            error={errors.phone}
          />

          <Select
            name="gender"
            label="Gender"
            value={formData.gender}
            onChange={handleChange}
            options={GENDER_OPTIONS}
            placeholder="Select gender"
            required
            error={errors.gender}
          />
        </div>
      </div>

      <div className="registration-form__section">
        <div className="registration-form__section-head">
          <h3>Academic Placement & Address</h3>
          <p>Enrollment department, current year, and residential address.</p>
        </div>

        <div className="registration-form__grid">
          <Select
            name="department"
            label="Department"
            value={formData.department}
            onChange={handleChange}
            options={DEPARTMENT_OPTIONS}
            placeholder="Select department"
            required
            error={errors.department}
          />

          <Select
            name="year"
            label="Academic Year"
            value={formData.year}
            onChange={handleChange}
            options={ACADEMIC_YEAR_OPTIONS}
            placeholder="Select academic year"
            required
            error={errors.year}
          />

          <div className="registration-form__full">
            <Textarea
              name="address"
              label="Residential Address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter residential street address, city, state, and postal code"
              required
              error={errors.address}
            />
          </div>
        </div>
      </div>

      <div className="registration-form__actions">
        <Button type="button" variant="secondary" onClick={handleCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isEditMode ? <Save size={16} /> : <UserPlus size={16} />}
          <span>
            {isSubmitting
              ? isEditMode
                ? 'Saving...'
                : 'Registering...'
              : isEditMode
                ? 'Save Changes'
                : 'Register Student'}
          </span>
        </Button>
      </div>
    </form>
  );
}
