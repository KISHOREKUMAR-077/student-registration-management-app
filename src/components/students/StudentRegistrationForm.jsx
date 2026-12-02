import { useState } from 'react';
import { Save, UserPlus } from 'lucide-react';
import {
  ACADEMIC_YEAR_OPTIONS,
  DEPARTMENT_OPTIONS,
  GENDER_OPTIONS,
  STATUS_OPTIONS,
} from '../../constants/studentOptions';
import { generateUniqueStudentId, validateStudentForm } from '../../utils/studentUtils';
import { Alert, Button, Input, Select, Textarea } from '../common';
import './StudentRegistrationForm.css';

const TODAY_ISO = new Date().toISOString().split('T')[0];

const INITIAL_FORM_DATA = {
  name: '',
  email: '',
  phone: '',
  gender: '',
  dob: '',
  department: '',
  year: '',
  address: '',
  status: 'Active',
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
    dob: student.dob || '',
    department: student.department || '',
    year: student.year || '',
    address: student.address || '',
    status: student.status || 'Active',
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
  const [successInfo, setSuccessInfo] = useState(null);

  const studentId = isEditMode
    ? initialStudent.id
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
    setSuccessInfo(null);
    onCancel?.();
  };

  const handleSubmit = (event) => {
    event.preventDefault();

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

    if (isEditMode) {
      const updatedStudent = {
        ...initialStudent,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        dob: formData.dob,
        department: formData.department,
        year: formData.year,
        address: formData.address.trim(),
        status: formData.status || initialStudent.status || 'Active',
      };

      onUpdateStudent?.(updatedStudent);
      return;
    }

    const newStudent = {
      id: studentId,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      gender: formData.gender,
      dob: formData.dob,
      department: formData.department,
      year: formData.year,
      address: formData.address.trim(),
      status: 'Active',
      isRecent: true,
      registeredAt: new Date().toISOString(),
    };

    onRegisterStudent?.(newStudent);
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setSuccessInfo({
      id: newStudent.id,
      name: newStudent.name,
    });
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  return (
    <form className="registration-form" onSubmit={handleSubmit} noValidate>
      {successInfo && (
        <Alert
          variant="success"
          title="Student registered successfully"
          message={`${successInfo.name} (${successInfo.id}) has been added and saved to localStorage.`}
          onClose={() => setSuccessInfo(null)}
        />
      )}

      {hasErrors && (
        <Alert
          variant="error"
          title="Please fix the highlighted fields"
          message="Some required details are missing or invalid."
        />
      )}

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

        <Input
          name="dob"
          label="Date of Birth"
          type="date"
          max={TODAY_ISO}
          value={formData.dob}
          onChange={handleChange}
          required
          error={errors.dob}
        />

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

        {isEditMode && (
          <Select
            name="status"
            label="Enrollment Status"
            value={formData.status}
            onChange={handleChange}
            options={STATUS_OPTIONS}
            placeholder="Select status"
          />
        )}

        <div className="registration-form__full">
          <Textarea
            name="address"
            label="Address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter residential street address, city, state, and postal code"
            required
            error={errors.address}
          />
        </div>
      </div>

      <div className="registration-form__actions">
        <Button type="button" variant="secondary" onClick={handleCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEditMode ? <Save size={16} /> : <UserPlus size={16} />}
          <span>{isEditMode ? 'Save Changes' : 'Register Student'}</span>
        </Button>
      </div>
    </form>
  );
}
