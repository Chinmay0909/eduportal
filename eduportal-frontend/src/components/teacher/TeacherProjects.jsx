// src/components/teacher/TeacherProjects.jsx
import React, { useState, useEffect } from 'react';
import { teacherAPI, formatDate, downloadFile } from '../../services/api';
import { FileText, User, Users, Clock, CheckCircle, XCircle, Download, MessageSquare } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const TeacherProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('submitted');
  const [reviewingProject, setReviewingProject] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, [filterStatus]);

  // Helper function to safely parse members data
  const parseMembers = (members) => {
    if (!members) return [];
    
    // If it's already an array, return it
    if (Array.isArray(members)) {
      return members;
    }
    
    // If it's a string, try to parse it
    if (typeof members === 'string') {
      try {
        const parsed = JSON.parse(members);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.error('Error parsing members:', error);
        return [];
      }
    }
    
    // If it's an object, wrap in array
    if (typeof members === 'object') {
      return [members];
    }
    
    return [];
  };

  const fetchProjects = async () => {
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const response = await teacherAPI.getProjects(params);
      if (response.data.success) {
        setProjects(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (projectId, projectTitle, studentName) => {
    try {
      const response = await teacherAPI.downloadProject(projectId);
      if (response.data.success) {
        const downloadUrl = response.data.data.downloadUrl;
        const fileName = response.data.data.fileName || `${projectTitle}_${studentName}.zip`;
        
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
      toast.error('Failed to download project');
    }
  };

  const handleReview = (project) => {
    setReviewingProject(project);
    setFeedback(project.feedback || '');
    setSelectedStatus(project.status === 'submitted' ? 'pending' : project.status);
  };

  const submitReview = async () => {
    if (!selectedStatus) {
      toast.error('Please select a status');
      return;
    }

    if (selectedStatus === 'rejected' && !feedback.trim()) {
      toast.error('Please provide feedback for rejected projects');
      return;
    }

    setSubmitting(true);

    try {
      const response = await teacherAPI.updateProjectStatus(reviewingProject.id, {
        status: selectedStatus,
        feedback: feedback.trim()
      });

      if (response.data.success) {
        toast.success('Project review submitted successfully');
        setReviewingProject(null);
        setFeedback('');
        setSelectedStatus('');
        fetchProjects(); // Refresh the list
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
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading projects..." />;
  }

  const statusCounts = projects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Projects to Review</h2>
        <p className="text-gray-600">Review and provide feedback on student projects</p>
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
          Pending Review ({statusCounts.submitted || 0})
        </button>
        <button
          onClick={() => setFilterStatus('approved')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filterStatus === 'approved'
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Approved ({statusCounts.approved || 0})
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
          All Projects ({projects.length})
        </button>
      </div>

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No projects to review
          </h3>
          <p className="text-gray-500">
            {filterStatus === 'all' 
              ? 'No projects have been assigned to you yet'
              : `No ${filterStatus} projects found`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => {
            const members = parseMembers(project.members);
            
            return (
              <div key={project.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Project Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {project.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            {project.project_type === 'group' ? (
                              <Users className="h-4 w-4 mr-1" />
                            ) : (
                              <User className="h-4 w-4 mr-1" />
                            )}
                            {project.project_type === 'group' ? 'Group Project' : 'Individual Project'}
                          </span>
                          <span>{project.department}</span>
                          <span>{project.year} - {project.semester}</span>
                        </div>
                      </div>
                      <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                        {getStatusIcon(project.status)}
                        <span className="ml-1 capitalize">{project.status}</span>
                      </div>
                    </div>

                    {/* Student Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Student</p>
                        <p className="font-medium text-gray-900">
                          {project.student_name} ({project.student_id})
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Department</p>
                        <p className="font-medium text-gray-900">{project.student_department}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Batch</p>
                        <p className="font-medium text-gray-900">{project.batch || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Submission Date</p>
                        <p className="font-medium text-gray-900">{formatDate(project.submission_date)}</p>
                      </div>
                      {project.approval_date && (
                        <div>
                          <p className="text-sm text-gray-600">Review Date</p>
                          <p className="font-medium text-gray-900">{formatDate(project.approval_date)}</p>
                        </div>
                      )}
                    </div>

                    {/* Team Members (for group projects) */}
                    {project.project_type === 'group' && members.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">Team Members</p>
                        <div className="flex flex-wrap gap-2">
                          {members.map((member, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {typeof member === 'object' ? `${member.name} (${member.studentId})` : member}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Current Feedback */}
                    {project.feedback && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">Your Feedback</p>
                        <div className={`p-3 rounded-lg ${
                          project.status === 'approved' 
                            ? 'bg-green-50 border border-green-200'
                            : project.status === 'rejected'
                            ? 'bg-red-50 border border-red-200'
                            : 'bg-blue-50 border border-blue-200'
                        }`}>
                          <p className={`text-sm ${
                            project.status === 'approved' 
                              ? 'text-green-700'
                              : project.status === 'rejected'
                              ? 'text-red-700'
                              : 'text-blue-700'
                          }`}>
                            {project.feedback}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleDownload(project.id, project.title, project.student_name)}
                          className="flex items-center text-primary-600 hover:text-primary-800 text-sm font-medium"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download Project
                        </button>
                      </div>
                      <button
                        onClick={() => handleReview(project)}
                        className="flex items-center btn btn-primary text-sm"
                      >
                        <MessageSquare className="h-4 w-4 mr-1" />
                        {project.status === 'submitted' ? 'Review' : 'Update Review'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {reviewingProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Review Project: {reviewingProject.title}
              </h3>
              
              <div className="space-y-4">
                {/* Project Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Project Information</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Student:</span>
                      <span className="ml-2 font-medium">{reviewingProject.student_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Student ID:</span>
                      <span className="ml-2 font-medium">{reviewingProject.student_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Type:</span>
                      <span className="ml-2 font-medium capitalize">{reviewingProject.project_type}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Submitted:</span>
                      <span className="ml-2 font-medium">{formatDate(reviewingProject.submission_date)}</span>
                    </div>
                  </div>
                </div>

                {/* Status Selection */}
                <div className="form-group">
                  <label className="form-label">Review Status *</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="input"
                  >
                    <option value="">Select Status</option>
                    <option value="pending">Pending (Under Review)</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected (Needs Revision)</option>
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
                    placeholder="Provide detailed feedback for the student..."
                    rows={5}
                    className="input resize-none"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedStatus === 'approved' 
                      ? 'Congratulate the student and highlight strengths'
                      : selectedStatus === 'rejected'
                      ? 'Explain what needs improvement and provide specific guidance'
                      : 'Provide constructive feedback to help the student improve'
                    }
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setReviewingProject(null);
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

export default TeacherProjects;