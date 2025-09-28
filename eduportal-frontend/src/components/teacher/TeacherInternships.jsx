import React, { useState, useEffect } from 'react';
import { teacherAPI, formatDate } from '../../services/api';
import { Briefcase, Clock, CheckCircle, XCircle, Download, MessageSquare, DollarSign, Calendar } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const TeacherInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('submitted');
  const [reviewingInternship, setReviewingInternship] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchInternships();
  }, [filterStatus]);

  const fetchInternships = async () => {
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const response = await teacherAPI.getInternships(params);
      if (response.data.success) {
        setInternships(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch internships:', error);
      toast.error('Failed to load internships');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (internshipId, companyName, position, studentName) => {
    try {
      const response = await teacherAPI.downloadCertificate(internshipId);
      if (response.data.success) {
        const downloadUrl = response.data.data.downloadUrl;
        const fileName = response.data.data.fileName || `${companyName}_${position}_${studentName}_certificate.pdf`;
        
        // Create download link
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success('Download started');
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download certificate');
    }
  };

  const handleReview = (internship) => {
    setReviewingInternship(internship);
    setFeedback(internship.feedback || '');
    setSelectedStatus(internship.status === 'submitted' ? 'pending' : internship.status);
  };

  const submitReview = async () => {
    if (!selectedStatus) {
      toast.error('Please select a status');
      return;
    }

    if (selectedStatus === 'rejected' && !feedback.trim()) {
      toast.error('Please provide feedback for rejected certificates');
      return;
    }

    setSubmitting(true);

    try {
      const response = await teacherAPI.updateInternshipStatus(reviewingInternship.id, {
        status: selectedStatus,
        feedback: feedback.trim()
      });

      if (response.data.success) {
        toast.success('Internship review submitted successfully');
        setReviewingInternship(null);
        setFeedback('');
        setSelectedStatus('');
        fetchInternships(); // Refresh the list
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted':
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'verified':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Briefcase className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'verified':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading internships..." />;
  }

  const statusCounts = internships.reduce((acc, internship) => {
    acc[internship.status] = (acc[internship.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Internships to Verify</h2>
        <p className="text-gray-600">Verify and validate student internship certificates</p>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('submitted')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'submitted'
              ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Pending Verification ({statusCounts.submitted || 0})
        </button>
        <button
          onClick={() => setFilterStatus('verified')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'verified'
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Verified ({statusCounts.verified || 0})
        </button>
        <button
          onClick={() => setFilterStatus('rejected')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'rejected'
              ? 'bg-red-100 text-red-800 border border-red-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Rejected ({statusCounts.rejected || 0})
        </button>
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'all'
              ? 'bg-primary-100 text-primary-800 border border-primary-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          All Internships ({internships.length})
        </button>
      </div>

      {/* Internships List */}
      {internships.length === 0 ? (
        <div className="card text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No internships to verify
          </h3>
          <p className="text-gray-500">
            {filterStatus === 'all' 
              ? 'No internship certificates have been assigned to you yet'
              : `No ${filterStatus} internships found`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((internship) => (
            <div key={internship.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Internship Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {internship.position} at {internship.company_name}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {internship.duration}
                        </span>
                        <span className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          {internship.stipend === 'yes' ? 'Paid' : 'Unpaid'}
                        </span>
                      </div>
                    </div>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(internship.status)}`}>
                      {getStatusIcon(internship.status)}
                      <span className="ml-1 capitalize">
                        {internship.status === 'verified' ? 'Verified' : internship.status}
                      </span>
                    </div>
                  </div>

                  {/* Student and Internship Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Student</p>
                      <p className="font-medium text-gray-900">
                        {internship.student_name} ({internship.student_id})
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Department</p>
                      <p className="font-medium text-gray-900">{internship.student_department}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Batch</p>
                      <p className="font-medium text-gray-900">{internship.batch || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Start Date</p>
                      <p className="font-medium text-gray-900">{formatDate(internship.start_date)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">End Date</p>
                      <p className="font-medium text-gray-900">{formatDate(internship.end_date)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Submission Date</p>
                      <p className="font-medium text-gray-900">{formatDate(internship.created_at)}</p>
                    </div>
                    {internship.verification_date && (
                      <div>
                        <p className="text-sm text-gray-600">Verification Date</p>
                        <p className="font-medium text-gray-900">{formatDate(internship.verification_date)}</p>
                      </div>
                    )}
                  </div>

                  {/* Company Information */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Internship Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Company:</span>
                        <span className="ml-2 font-medium text-gray-900">{internship.company_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Position:</span>
                        <span className="ml-2 font-medium text-gray-900">{internship.position}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Duration:</span>
                        <span className="ml-2 font-medium text-gray-900">{internship.duration}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Stipend:</span>
                        <span className={`ml-2 font-medium ${
                          internship.stipend === 'yes' ? 'text-green-600' : 'text-gray-600'
                        }`}>
                          {internship.stipend === 'yes' ? 'Provided' : 'Not provided'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Current Feedback */}
                  {internship.feedback && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Your Feedback</p>
                      <div className={`p-3 rounded-lg ${
                        internship.status === 'verified' 
                          ? 'bg-green-50 border border-green-200'
                          : internship.status === 'rejected'
                          ? 'bg-red-50 border border-red-200'
                          : 'bg-blue-50 border border-blue-200'
                      }`}>
                        <p className={`text-sm ${
                          internship.status === 'verified' 
                            ? 'text-green-700'
                            : internship.status === 'rejected'
                            ? 'text-red-700'
                            : 'text-blue-700'
                        }`}>
                          {internship.feedback}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleDownload(internship.id, internship.company_name, internship.position, internship.student_name)}
                        className="flex items-center text-primary-600 hover:text-primary-800 text-sm font-medium"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        View Certificate
                      </button>
                    </div>
                    <button
                      onClick={() => handleReview(internship)}
                      className="flex items-center btn btn-primary text-sm"
                    >
                      <MessageSquare className="h-4 w-4 mr-1" />
                      {internship.status === 'submitted' ? 'Verify' : 'Update Review'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewingInternship && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Verify Internship: {reviewingInternship.position} at {reviewingInternship.company_name}
              </h3>
              
              <div className="space-y-4">
                {/* Internship Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Internship Information</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Student:</span>
                      <span className="ml-2 font-medium">{reviewingInternship.student_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Student ID:</span>
                      <span className="ml-2 font-medium">{reviewingInternship.student_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Company:</span>
                      <span className="ml-2 font-medium">{reviewingInternship.company_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration:</span>
                      <span className="ml-2 font-medium">{reviewingInternship.duration}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Stipend:</span>
                      <span className="ml-2 font-medium">{reviewingInternship.stipend === 'yes' ? 'Paid' : 'Unpaid'}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Submitted:</span>
                      <span className="ml-2 font-medium">{formatDate(reviewingInternship.created_at)}</span>
                    </div>
                  </div>
                </div>

                {/* Status Selection */}
                <div className="form-group">
                  <label className="form-label">Verification Status *</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="input"
                  >
                    <option value="">Select Status</option>
                    <option value="pending">Pending (Under Review)</option>
                    <option value="verified">Verified (Certificate is authentic)</option>
                    <option value="rejected">Rejected (Certificate needs correction)</option>
                  </select>
                </div>

                {/* Feedback */}
                <div className="form-group">
                  <label className="form-label">
                    Feedback {selectedStatus === 'rejected' && '*'}
                  </label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide feedback about the internship certificate..."
                    rows={5}
                    className="input resize-none"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedStatus === 'verified' 
                      ? 'Confirm the authenticity and acknowledge the achievement'
                      : selectedStatus === 'rejected'
                      ? 'Explain what needs to be corrected or clarified'
                      : 'Provide feedback about the certificate and internship details'
                    }
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setReviewingInternship(null);
                      setFeedback('');
                      setSelectedStatus('');
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitReview}
                    disabled={submitting}
                    className="btn btn-primary"
                  >
                    {submitting ? (
                      <LoadingSpinner size="sm" text="Submitting..." />
                    ) : (
                      'Submit Review'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherInternships;