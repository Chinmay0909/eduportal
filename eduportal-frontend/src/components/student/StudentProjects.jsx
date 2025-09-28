// src/components/student/StudentProjects.jsx
import React, { useState, useEffect } from 'react';
import { studentAPI, formatDate } from '../../services/api';
import { FileText, User, Users, Clock, CheckCircle, XCircle, Download } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';
import toast from 'react-hot-toast';

const StudentProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await studentAPI.getProjects();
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

  const filteredProjects = projects.filter(project => {
    if (filterStatus === 'all') return true;
    return project.status === filterStatus;
  });

  const statusCounts = projects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return <LoadingSpinner text="Loading your projects..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Projects</h2>
          <p className="text-gray-600">Track the status of your submitted projects</p>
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
          All Projects ({projects.length})
        </button>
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
      </div>

      {/* Projects List */}
      {filteredProjects.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {filterStatus === 'all' ? 'No projects submitted yet' : `No ${filterStatus} projects`}
          </h3>
          <p className="text-gray-500 mb-6">
            {filterStatus === 'all' 
              ? 'Start by submitting your first project'
              : `You don't have any ${filterStatus} projects`
            }
          </p>
          {filterStatus === 'all' && (
            <a
              href="/student/submit-project"
              className="btn btn-primary"
            >
              Submit Your First Project
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((project) => {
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

                    {/* Project Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Project Guide</p>
                        <p className="font-medium text-gray-900">
                          {project.guide_name || 'Not assigned'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Submission Date</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(project.submission_date)}
                        </p>
                      </div>
                      {project.approval_date && (
                        <div>
                          <p className="text-sm text-gray-600">
                            {project.status === 'approved' ? 'Approval Date' : 'Review Date'}
                          </p>
                          <p className="font-medium text-gray-900">
                            {formatDate(project.approval_date)}
                          </p>
                        </div>
                      )}
                      {project.grade && (
                        <div>
                          <p className="text-sm text-gray-600">Grade</p>
                          <p className="font-medium text-gray-900">{project.grade}</p>
                        </div>
                      )}
                    </div>

                    {/* Project Creator (for group projects) */}
                    {project.project_type === 'group' && project.creator_name && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-600">Project Created By</p>
                        <p className="font-medium text-gray-900">
                          {project.creator_name} ({project.creator_student_id})
                        </p>
                      </div>
                    )}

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

                    {/* Feedback */}
                    {project.feedback && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">Teacher Feedback</p>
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

                    {/* File Info */}
                    {project.file_url && (
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div className="flex items-center text-sm text-gray-600">
                          <FileText className="h-4 w-4 mr-2" />
                          <span>Project file uploaded</span>
                        </div>
                        <a
                          href={project.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-primary-600 hover:text-primary-800 text-sm font-medium"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Stats */}
      {projects.length > 0 && (
        <div className="card bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Quick Statistics</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">{projects.length}</p>
              <p className="text-sm text-gray-600">Total Projects</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">{statusCounts.submitted || 0}</p>
              <p className="text-sm text-gray-600">Pending Review</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{statusCounts.approved || 0}</p>
              <p className="text-sm text-gray-600">Approved</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{statusCounts.rejected || 0}</p>
              <p className="text-sm text-gray-600">Need Revision</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProjects;