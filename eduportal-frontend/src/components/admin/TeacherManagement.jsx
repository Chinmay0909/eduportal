import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { Plus, Search, Trash2, Users, UserCheck, Clock, ExternalLink } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const TeacherManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [verifiedTeachers, setVerifiedTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('created'); // 'created', 'pending', 'verified'

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    fetchAllTeacherData();
  }, []);

  const fetchAllTeacherData = async () => {
    try {
      const [teachersResponse, pendingResponse, verifiedResponse] = await Promise.all([
        adminAPI.getTeachers(),
        adminAPI.getPendingTeachers(),
        adminAPI.getVerifiedTeachers()
      ]);

      if (teachersResponse.data.success) {
        setTeachers(teachersResponse.data.data);
      }
      if (pendingResponse.data.success) {
        setPendingTeachers(pendingResponse.data.data);
      }
      if (verifiedResponse.data.success) {
        setVerifiedTeachers(verifiedResponse.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch teacher data:', error);
      toast.error('Failed to load teacher data');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await adminAPI.getTeachers();
      if (response.data.success) {
        setTeachers(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
      toast.error('Failed to load teachers');
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const response = await adminAPI.createTeacher(data);
      if (response.data.success) {
        toast.success('Teacher created successfully!');
        setShowAddForm(false);
        reset();
        fetchAllTeacherData();
      }
    } catch (error) {
      console.error('Failed to create teacher:', error);
      toast.error(error.response?.data?.message || 'Failed to create teacher');
    } finally {
      setSubmitting(false);
    }
  };

  // Updated delete function for permanent deletion
  const handleDelete = async (id, teacherName) => {
    const confirmMessage = `⚠️ PERMANENT DELETION WARNING ⚠️\n\nAre you sure you want to PERMANENTLY DELETE "${teacherName}"?\n\nThis action will:\n• Remove the teacher completely from the database\n• Delete all associated records\n• Cannot be undone\n\nType "DELETE" to confirm this permanent action.`;
    
    const confirmation = window.prompt(confirmMessage);
    
    if (confirmation === 'DELETE') {
      try {
        // Call the permanent delete API endpoint
        await adminAPI.deleteTeacherPermanently(id);
        toast.success('Teacher permanently deleted from database!');
        fetchAllTeacherData();
      } catch (error) {
        console.error('Failed to delete teacher permanently:', error);
        toast.error(error.response?.data?.message || 'Failed to delete teacher permanently');
      }
    } else if (confirmation !== null) {
      toast.error('Deletion cancelled. You must type "DELETE" exactly to confirm permanent deletion.');
    }
  };

  const handleVerifyTeacher = async (teacherId, action) => {
    try {
      const response = await adminAPI.verifyTeacher(teacherId, { action });
      if (response.data.success) {
        toast.success(response.data.message);
        fetchAllTeacherData(); // Refresh all data
      }
    } catch (error) {
      console.error('Failed to verify teacher:', error);
      toast.error(error.response?.data?.message || 'Failed to verify teacher');
    }
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.teacher_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPendingTeachers = pendingTeachers.filter(teacher =>
    teacher.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.teacher_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredVerifiedTeachers = verifiedTeachers.filter(teacher =>
    teacher.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.teacher_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const departments = ['Computer Science & Engineering', 'Electrical Engineering','Electronics & Computer Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Mechatronics Engineering','Automation & Robotics','Artifical Intelligence & Data Science','Basic Science & Humanities'];

  if (loading) {
    return <LoadingSpinner text="Loading teachers..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Teacher Management</h2>
          <p className="text-gray-600">Manage teacher accounts and information</p>
        </div>
        <div className="flex space-x-3">
          <Link
            to="/register/teacher"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary flex items-center space-x-2"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Teacher Registration</span>
          </Link>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Teacher</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('created')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'created'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="h-4 w-4 inline mr-2" />
            Admin Created ({teachers.length})
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'pending'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Clock className="h-4 w-4 inline mr-2" />
            Pending Verification ({pendingTeachers.length})
          </button>
          <button
            onClick={() => setActiveTab('verified')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'verified'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <UserCheck className="h-4 w-4 inline mr-2" />
            Verified Teachers ({verifiedTeachers.length})
          </button>
        </nav>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search teachers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Add Teacher Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Teacher</h3>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="form-group">
                  <label className="form-label">Teacher Name *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter full name"
                    {...register('teacherName', {
                      required: 'Teacher name is required',
                      minLength: { value: 2, message: 'Name must be at least 2 characters' }
                    })}
                  />
                  {errors.teacherName && (
                    <p className="form-error">{errors.teacherName.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Employee ID *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., SIT1234"
                    {...register('empId', {
                      required: 'Employee ID is required',
                      pattern: {
                        value: /^[SIT]{3}\d{4}$/,
                        message: 'Format: SIT1234 (SIT + 4 digits)'
                      }
                    })}
                  />
                  {errors.empId && (
                    <p className="form-error">{errors.empId.message}</p>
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
                  <label className="form-label">Experience (Years)</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="e.g., 5"
                    min="0"
                    max="50"
                    {...register('experience', {
                      min: { value: 0, message: 'Experience cannot be negative' },
                      max: { value: 50, message: 'Experience cannot exceed 50 years' }
                    })}
                  />
                  {errors.experience && (
                    <p className="form-error">{errors.experience.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Data Structures, Machine Learning"
                    {...register('specialization')}
                  />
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
                      'Create Teacher'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Content based on active tab */}
      {activeTab === 'created' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Admin Created Teachers ({filteredTeachers.length})
            </h3>
          </div>

          {filteredTeachers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No teachers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Teacher
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mobile
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Experience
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
                  {filteredTeachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {teacher.first_name} {teacher.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {teacher.specialization || 'No specialization'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.teacher_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.experience ? `${teacher.experience} years` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          teacher.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {teacher.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleDelete(teacher.id, `${teacher.first_name} ${teacher.last_name}`)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                          title="Permanently delete teacher"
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
      )}

      {activeTab === 'pending' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Pending Teacher Verification ({filteredPendingTeachers.length})
            </h3>
          </div>

          {filteredPendingTeachers.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No pending teacher verifications</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Teacher
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Experience
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registration Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPendingTeachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {teacher.first_name} {teacher.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {teacher.email}
                          </div>
                          <div className="text-sm text-gray-500">
                            {teacher.phone}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.teacher_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.experience} years
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(teacher.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleVerifyTeacher(teacher.id, 'approve')}
                            className="text-green-600 hover:text-green-900 transition-colors"
                            title="Approve teacher"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleVerifyTeacher(teacher.id, 'reject')}
                            className="text-red-600 hover:text-red-900 transition-colors"
                            title="Reject teacher"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'verified' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Verified Teachers ({filteredVerifiedTeachers.length})
            </h3>
          </div>

          {filteredVerifiedTeachers.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No verified teachers</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Teacher
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employee ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Experience
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Qualifications
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Login
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredVerifiedTeachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {teacher.first_name} {teacher.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {teacher.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.teacher_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.experience} years
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="max-w-xs truncate" title={teacher.qualifications}>
                          {teacher.qualifications}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.last_login ? new Date(teacher.last_login).toLocaleDateString() : 'Never'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Login Credentials Info */}
      <div className="card bg-green-50 border-green-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">ℹ</span>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-green-900">Teacher Login Information</h4>
            <p className="text-sm text-green-700 mt-1">
              Teachers can login using their <strong>Employee ID</strong> as username and 
              <strong> Mobile Number</strong> as password. Make sure to share these credentials securely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherManagement;