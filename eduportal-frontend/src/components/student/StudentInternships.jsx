import React, { useState, useEffect } from 'react';
import { studentAPI, formatDate } from '../../services/api';
import { Briefcase, Clock, CheckCircle, XCircle, Download, DollarSign, Calendar } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const StudentInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const response = await studentAPI.getInternships();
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

  const filteredInternships = internships.filter(internship => {
    if (filterStatus === 'all') return true;
    return internship.status === filterStatus;
  });

  const statusCounts = internships.reduce((acc, internship) => {
    acc[internship.status] = (acc[internship.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return <LoadingSpinner text="Loading your internships..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Internships</h2>
          <p className="text-gray-600">Track the verification status of your internship certificates</p>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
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
      </div>

      {/* Internships List */}
      {filteredInternships.length === 0 ? (
        <div className="card text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {filterStatus === 'all' ? 'No internships submitted yet' : `No ${filterStatus} internships`}
          </h3>
          <p className="text-gray-500 mb-6">
            {filterStatus === 'all' 
              ? 'Start by submitting your first internship certificate'
              : `You don't have any ${filterStatus} internships`
            }
          </p>
          {filterStatus === 'all' && (
            <a
              href="/student/submit-internship"
              className="btn btn-primary"
            >
              Submit Your First Internship
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInternships.map((internship) => (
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

                  {/* Internship Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Start Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(internship.start_date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">End Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(internship.end_date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Submission Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(internship.created_at)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Verifying Teacher</p>
                      <p className="font-medium text-gray-900">
                        {internship.guide_name || 'Not assigned'}
                      </p>
                    </div>
                    {internship.verification_date && (
                      <div>
                        <p className="text-sm text-gray-600">
                          {internship.status === 'verified' ? 'Verification Date' : 'Review Date'}
                        </p>
                        <p className="font-medium text-gray-900">
                          {formatDate(internship.verification_date)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Company Information */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Company Details</h4>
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

                  {/* Feedback */}
                  {internship.feedback && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">Teacher Feedback</p>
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

                  {/* Certificate File */}
                  {internship.certificate_url && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center text-sm text-gray-600">
                        <Briefcase className="h-4 w-4 mr-2" />
                        <span>Certificate uploaded</span>
                      </div>
                      <a
                        href={internship.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-primary-600 hover:text-primary-800 text-sm font-medium"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        View Certificate
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      {internships.length > 0 && (
        <div className="card bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Quick Statistics</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-purple-600">{internships.length}</p>
              <p className="text-sm text-gray-600">Total Internships</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">{statusCounts.submitted || 0}</p>
              <p className="text-sm text-gray-600">Pending Verification</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{statusCounts.verified || 0}</p>
              <p className="text-sm text-gray-600">Verified</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {internships.filter(i => i.stipend === 'yes').length}
              </p>
              <p className="text-sm text-gray-600">Paid Internships</p>
            </div>
          </div>
        </div>
      )}

      {/* Experience Summary */}
      {internships.filter(i => i.status === 'verified').length > 0 && (
        <div className="card bg-green-50 border-green-200">
          <h4 className="font-medium text-green-900 mb-3">Experience Summary</h4>
          <div className="text-sm text-green-700">
            <p className="mb-2">
              <strong>Verified Internships:</strong> {internships.filter(i => i.status === 'verified').length}
            </p>
            <p className="mb-2">
              <strong>Companies:</strong> {[...new Set(internships.filter(i => i.status === 'verified').map(i => i.company_name))].join(', ')}
            </p>
            <p>
              <strong>Roles:</strong> {[...new Set(internships.filter(i => i.status === 'verified').map(i => i.position))].join(', ')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentInternships;