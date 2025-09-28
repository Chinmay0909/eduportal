import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { adminAPI } from '../../services/api';
import { Plus, Search, Trash2, Users } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await adminAPI.getStudents();
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const response = await adminAPI.createStudent(data);
      if (response.data.success) {
        toast.success('Student created successfully!');
        setShowAddForm(false);
        reset();
        fetchStudents();
      }
    } catch (error) {
      console.error('Failed to create student:', error);
      toast.error(error.response?.data?.message || 'Failed to create student');
    } finally {
      setSubmitting(false);
    }
  };

  // NEW - USE THIS
const handleDelete = async (id, studentName) => {
  const confirmMessage = `⚠️ PERMANENT DELETION WARNING ⚠️\n\nAre you sure you want to PERMANENTLY DELETE "${studentName}"?\n\nThis action will:\n• Remove the student completely from the database\n• Delete all associated records\n• Cannot be undone\n\nType "DELETE" to confirm this permanent action.`;
  
  const confirmation = window.prompt(confirmMessage);
  
  if (confirmation === 'DELETE') {
    try {
      await adminAPI.deleteStudentPermanently(id);
      toast.success('Student permanently deleted from database!');
      fetchStudents();
    } catch (error) {
      console.error('Failed to delete student permanently:', error);
      toast.error(error.response?.data?.message || 'Failed to delete student permanently');
    }
  } else if (confirmation !== null) {
    toast.error('Deletion cancelled. You must type "DELETE" exactly to confirm permanent deletion.');
  }
};

  const filteredStudents = students.filter(student =>
    student.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const departments = ['Computer Science & Engineering', 'Electrical Engineering','Electronics & Computer Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Mechatronics Engineering','Automation & Robotics','Artifical Intelligence & Data Science','Basic Science & Humanities'];
  const batches = ['2020', '2021', '2022', '2023', '2024'];

  if (loading) {
    return <LoadingSpinner text="Loading students..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Student Management</h2>
          <p className="text-gray-600">Manage student accounts and information</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search students..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Add Student Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Student</h3>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="form-group">
                  <label className="form-label">Student Name *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter full name"
                    {...register('studentName', {
                      required: 'Student name is required',
                      minLength: { value: 2, message: 'Name must be at least 2 characters' }
                    })}
                  />
                  {errors.studentName && (
                    <p className="form-error">{errors.studentName.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Student ID *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., 1234567890"
                    {...register('studentId', {
                      required: 'Student ID is required',
                      pattern: {
                        value: /^\d{10}$/,
                        message: 'Student ID must be exactly 10 digits'
                      }
                    })}
                  />
                  {errors.studentId && (
                    <p className="form-error">{errors.studentId.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Department *</label>
                  <select
                    className="input"
                    {...register('department', { required: 'Department is required' })}
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  {errors.department && (
                    <p className="form-error">{errors.department.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number *</label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="Enter 10-digit mobile number"
                    {...register('mobileNo', {
                      required: 'Mobile number is required',
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: 'Please enter a valid 10-digit mobile number'
                      }
                    })}
                  />
                  {errors.mobileNo && (
                    <p className="form-error">{errors.mobileNo.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Batch</label>
                  <select className="input" {...register('batch')}>
                    <option value="">Select Batch</option>
                    {batches.map(batch => (
                      <option key={batch} value={batch}>{batch}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., AI & ML, Web Development"
                    {...register('specialization')}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Enrollment Year</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="e.g., 2023"
                    min="2020"
                    max="2030"
                    {...register('enrollmentYear', {
                      min: { value: 2020, message: 'Year must be 2020 or later' },
                      max: { value: 2030, message: 'Year must be 2030 or earlier' }
                    })}
                  />
                  {errors.enrollmentYear && (
                    <p className="form-error">{errors.enrollmentYear.message}</p>
                  )}
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      reset();
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                  >
                    {submitting ? (
                      <LoadingSpinner size="sm" text="Creating..." />
                    ) : (
                      'Create Student'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Students List */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Students ({filteredStudents.length})
          </h3>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No students found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mobile
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Batch
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {student.first_name} {student.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {student.specialization || 'No specialization'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.student_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.batch || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        student.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {student.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleDelete(student.id, `${student.first_name} ${student.last_name}`)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                        title="Deactivate student"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Login Credentials Info */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">ℹ</span>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900">Student Login Information</h4>
            <p className="text-sm text-blue-700 mt-1">
              Students can login using their <strong>Student ID</strong> as username and 
              <strong> Mobile Number</strong> as password. Make sure to share these credentials securely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentManagement;