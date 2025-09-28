import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Users, Eye, Search, Filter } from 'lucide-react';
import { teacherAPI } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import { formatDate } from '../../services/api';
import toast from 'react-hot-toast';

const StudentVerification = () => {
  const [pendingStudents, setPendingStudents] = useState([]);
  const [verifiedStudents, setVerifiedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [processingStudent, setProcessingStudent] = useState(null);
  const [verificationModal, setVerificationModal] = useState({ show: false, student: null, action: null });
  const [verificationNotes, setVerificationNotes] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const [pendingResponse, verifiedResponse] = await Promise.all([
        teacherAPI.getPendingStudents(),
        teacherAPI.getVerifiedStudents()
      ]);

      if (pendingResponse.data.success) {
        setPendingStudents(pendingResponse.data.data);
      }

      if (verifiedResponse.data.success) {
        setVerifiedStudents(verifiedResponse.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch student data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (studentId, action) => {
    setProcessingStudent(studentId);
    try {
      const response = await teacherAPI.verifyStudent(studentId, {
        action,
        notes: verificationNotes
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setVerificationModal({ show: false, student: null, action: null });
        setVerificationNotes('');
        await fetchStudents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setProcessingStudent(null);
    }
  };

  const openVerificationModal = (student, action) => {
    setVerificationModal({ show: true, student, action });
    setVerificationNotes('');
  };

  const getDepartments = (students) => {
    const departments = [...new Set(students.map(s => s.department))];
    return departments.filter(Boolean);
  };

  const filterStudents = (students) => {
    return students.filter(student => {
      const matchesSearch = !searchTerm ||
        student.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.student_id.includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDepartment = !departmentFilter || student.department === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  };

  const StudentCard = ({ student, isPending = true }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold text-lg">
              {student.first_name?.[0]}{student.last_name?.[0]}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {student.first_name} {student.last_name}
            </h3>
            <p className="text-sm text-gray-500">PRN: {student.student_id}</p>
          </div>
        </div>
        {isPending ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Verified
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-500">Email</p>
          <p className="text-sm font-medium text-gray-900">{student.email}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Phone</p>
          <p className="text-sm font-medium text-gray-900">{student.phone}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Department</p>
          <p className="text-sm font-medium text-gray-900">{student.department}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Batch</p>
          <p className="text-sm font-medium text-gray-900">{student.batch}</p>
        </div>
      </div>

      {student.specialization && (
        <div className="mb-4">
          <p className="text-sm text-gray-500">Specialization</p>
          <p className="text-sm font-medium text-gray-900">{student.specialization}</p>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <span>Enrollment Year: {student.enrollment_year}</span>
        <span>
          {isPending ? `Registered: ${formatDate(student.created_at)}` : `Verified: ${formatDate(student.verification_date)}`}
        </span>
      </div>

      {isPending && (
        <div className="flex space-x-3">
          <button
            onClick={() => openVerificationModal(student, 'approve')}
            disabled={processingStudent === student.id}
            className="flex-1 btn btn-success text-sm py-2"
          >
            {processingStudent === student.id ? (
              <LoadingSpinner size="xs" text="Processing..." />
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </>
            )}
          </button>
          <button
            onClick={() => openVerificationModal(student, 'reject')}
            disabled={processingStudent === student.id}
            className="flex-1 btn btn-danger text-sm py-2"
          >
            <XCircle className="h-4 w-4 mr-2" />
            Reject
          </button>
        </div>
      )}

      {!isPending && student.verified_by_name && (
        <div className="text-sm text-gray-500">
          <p>Verified by: {student.verified_by_name}</p>
          {student.verification_notes && (
            <p className="mt-1">Notes: {student.verification_notes}</p>
          )}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Loading students..." />
      </div>
    );
  }

  const currentStudents = activeTab === 'pending' ? pendingStudents : verifiedStudents;
  const filteredStudents = filterStudents(currentStudents);
  const departments = getDepartments([...pendingStudents, ...verifiedStudents]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Student Account Verification</h1>
        <p className="text-gray-600">Review and verify student account registrations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending Verification</p>
              <p className="text-2xl font-semibold text-gray-900">{pendingStudents.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Verified Students</p>
              <p className="text-2xl font-semibold text-gray-900">{verifiedStudents.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Students</p>
              <p className="text-2xl font-semibold text-gray-900">{pendingStudents.length + verifiedStudents.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'pending'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Pending Verification ({pendingStudents.length})
          </button>
          <button
            onClick={() => setActiveTab('verified')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'verified'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Verified Students ({verifiedStudents.length})
          </button>
        </nav>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, PRN, or email..."
              className="pl-10 input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="sm:w-48">
          <select
            className="input"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Students List */}
      {filteredStudents.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            {activeTab === 'pending' ? 'No pending verifications' : 'No verified students'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {activeTab === 'pending'
              ? 'All student accounts have been processed.'
              : 'No students have been verified yet.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredStudents.map(student => (
            <StudentCard
              key={student.id}
              student={student}
              isPending={activeTab === 'pending'}
            />
          ))}
        </div>
      )}

      {/* Verification Modal */}
      {verificationModal.show && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {verificationModal.action === 'approve' ? 'Approve' : 'Reject'} Student Account
              </h3>

              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium">
                  {verificationModal.student?.first_name} {verificationModal.student?.last_name}
                </p>
                <p className="text-sm text-gray-500">PRN: {verificationModal.student?.student_id}</p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  rows="3"
                  placeholder={verificationModal.action === 'approve' ? 'Add verification notes...' : 'Reason for rejection...'}
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setVerificationModal({ show: false, student: null, action: null })}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  disabled={processingStudent}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleVerification(verificationModal.student.id, verificationModal.action)}
                  disabled={processingStudent}
                  className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-md ${
                    verificationModal.action === 'approve'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {processingStudent ? (
                    <LoadingSpinner size="xs" text="Processing..." />
                  ) : (
                    verificationModal.action === 'approve' ? 'Approve' : 'Reject'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentVerification;