import React, { useState, useEffect } from 'react';
import { teacherAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Briefcase, CheckCircle, Clock, Users, Download } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';

const TeacherHome = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await teacherAPI.getDashboardSummary();
      if (response.data.success) {
        setSummary(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch summary:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  const statCards = [
    {
      title: 'Total Projects',
      value: summary?.totalProjects || 0,
      icon: FileText,
      color: 'bg-blue-500',
      description: 'Projects assigned to you'
    },
    {
      title: 'Pending Reviews',
      value: summary?.pendingProjects || 0,
      icon: Clock,
      color: 'bg-yellow-500',
      description: 'Projects awaiting review'
    },
    {
      title: 'Total Internships',
      value: summary?.totalInternships || 0,
      icon: Briefcase,
      color: 'bg-purple-500',
      description: 'Internships to verify'
    },
    {
      title: 'Approved/Verified',
      value: (summary?.approvedProjects || 0) + (summary?.verifiedInternships || 0),
      icon: CheckCircle,
      color: 'bg-green-500',
      description: 'Total approved items'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.first_name}!
        </h1>
        <p className="text-green-100">
          Review and manage student projects and internship certificates efficiently.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-green-200">Employee ID:</span>
            <span className="ml-2 font-medium">{user?.teacher_id}</span>
          </div>
          <div>
            <span className="text-green-200">Department:</span>
            <span className="ml-2 font-medium">{user?.department}</span>
          </div>
          {user?.experience && (
            <div>
              <span className="text-green-200">Experience:</span>
              <span className="ml-2 font-medium">{user?.experience} years</span>
            </div>
          )}
          {user?.specialization && (
            <div>
              <span className="text-green-200">Specialization:</span>
              <span className="ml-2 font-medium">{user?.specialization}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
                </div>
                <div className={`${stat.color} rounded-full p-3`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a 
              href="/teacher/projects"
              className="flex items-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer group"
            >
              <FileText className="h-5 w-5 text-blue-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-medium text-gray-900">Review Projects</p>
                <p className="text-sm text-gray-600">
                  {summary?.pendingProjects || 0} projects waiting for review
                </p>
              </div>
            </a>
            <a 
              href="/teacher/internships"
              className="flex items-center p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer group"
            >
              <Briefcase className="h-5 w-5 text-purple-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-medium text-gray-900">Verify Internships</p>
                <p className="text-sm text-gray-600">
                  {summary?.pendingInternships || 0} certificates to verify
                </p>
              </div>
            </a>
            <a 
              href="/repository"
              className="flex items-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer group"
            >
              <Download className="h-5 w-5 text-green-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-medium text-gray-900">Access Repository</p>
                <p className="text-sm text-gray-600">Download approved projects and certificates</p>
              </div>
            </a>
          </div>
        </div>

        {/* Work Summary */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Work Summary</h3>
          <div className="space-y-4">
            {/* Projects Progress */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Projects Reviewed</span>
                <span className="text-sm text-gray-500">
                  {summary?.approvedProjects || 0}/{summary?.totalProjects || 0}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: summary?.totalProjects > 0 
                      ? `${(summary.approvedProjects / summary.totalProjects) * 100}%` 
                      : '0%' 
                  }}
                ></div>
              </div>
            </div>

            {/* Internships Progress */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Internships Verified</span>
                <span className="text-sm text-gray-500">
                  {summary?.verifiedInternships || 0}/{summary?.totalInternships || 0}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: summary?.totalInternships > 0 
                      ? `${(summary.verifiedInternships / summary.totalInternships) * 100}%` 
                      : '0%' 
                  }}
                ></div>
              </div>
            </div>

            {/* Response Time */}
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Response Guidelines</h4>
              <div className="space-y-1 text-xs text-gray-600">
                <p>• Review projects within 3-5 business days</p>
                <p>• Provide detailed feedback for improvements</p>
                <p>• Verify internship certificates promptly</p>
                <p>• Use the repository to access all approved content</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Items Alert */}
      {(summary?.pendingProjects > 0 || summary?.pendingInternships > 0) && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h4 className="text-sm font-medium text-yellow-900">Pending Reviews</h4>
              <div className="text-sm text-yellow-700 mt-1">
                {summary?.pendingProjects > 0 && (
                  <p>• {summary.pendingProjects} project{summary.pendingProjects > 1 ? 's' : ''} waiting for review</p>
                )}
                {summary?.pendingInternships > 0 && (
                  <p>• {summary.pendingInternships} internship{summary.pendingInternships > 1 ? 's' : ''} waiting for verification</p>
                )}
                <p className="mt-2 font-medium">Students are waiting for your feedback. Please review when convenient.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Teaching Impact */}
      <div className="card bg-green-50 border-green-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <Users className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-green-900">Teaching Impact</h4>
            <div className="text-sm text-green-700 mt-1">
              <p>
                You have guided <strong>{summary?.totalProjects || 0}</strong> student projects and verified{' '}
                <strong>{summary?.totalInternships || 0}</strong> internship certificates, helping students 
                grow their skills and advance their careers.
              </p>
              {(summary?.approvedProjects > 0 || summary?.verifiedInternships > 0) && (
                <p className="mt-2">
                  Your approved work is now part of the institutional repository, 
                  serving as valuable resources for future students.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherHome;