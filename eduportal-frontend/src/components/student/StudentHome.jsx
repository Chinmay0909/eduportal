import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Briefcase, CheckCircle, Clock, XCircle } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner';

const StudentHome = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await studentAPI.getDashboardSummary();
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
      description: 'Projects submitted'
    },
    {
      title: 'Approved Projects',
      value: summary?.approvedProjects || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      description: 'Projects approved'
    },
    {
      title: 'Total Internships',
      value: summary?.totalInternships || 0,
      icon: Briefcase,
      color: 'bg-purple-500',
      description: 'Internships submitted'
    },
    {
      title: 'Verified Internships',
      value: summary?.verifiedInternships || 0,
      icon: CheckCircle,
      color: 'bg-green-600',
      description: 'Internships verified'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.first_name}!
        </h1>
        <p className="text-primary-100">
          Track your academic progress, submit projects, and manage your internship certificates.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-primary-200">Student ID:</span>
            <span className="ml-2 font-medium">{user?.student_id}</span>
          </div>
          <div>
            <span className="text-primary-200">Department:</span>
            <span className="ml-2 font-medium">{user?.department}</span>
          </div>
          {user?.batch && (
            <div>
              <span className="text-primary-200">Batch:</span>
              <span className="ml-2 font-medium">{user?.batch}</span>
            </div>
          )}
          {user?.specialization && (
            <div>
              <span className="text-primary-200">Specialization:</span>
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
              href="/student/submit-project"
              className="flex items-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer group"
            >
              <FileText className="h-5 w-5 text-blue-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-medium text-gray-900">Submit New Project</p>
                <p className="text-sm text-gray-600">Upload your project with documentation</p>
              </div>
            </a>
            <a 
              href="/student/submit-internship"
              className="flex items-center p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer group"
            >
              <Briefcase className="h-5 w-5 text-purple-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-medium text-gray-900">Submit Internship Certificate</p>
                <p className="text-sm text-gray-600">Upload your internship completion certificate</p>
              </div>
            </a>
            <a 
              href="/student/projects"
              className="flex items-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer group"
            >
              <CheckCircle className="h-5 w-5 text-green-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <p className="font-medium text-gray-900">View My Projects</p>
                <p className="text-sm text-gray-600">Check status and feedback from teachers</p>
              </div>
            </a>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Overview</h3>
          <div className="space-y-4">
            {/* Project Progress */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Projects Progress</span>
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

            {/* Internship Progress */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Internships Progress</span>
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

            {/* Status Legend */}
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Status Guide</h4>
              <div className="space-y-1 text-xs">
                <div className="flex items-center">
                  <Clock className="h-3 w-3 text-yellow-500 mr-2" />
                  <span className="text-gray-600">Pending Review</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-3 w-3 text-green-500 mr-2" />
                  <span className="text-gray-600">Approved/Verified</span>
                </div>
                <div className="flex items-center">
                  <XCircle className="h-3 w-3 text-red-500 mr-2" />
                  <span className="text-gray-600">Rejected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tips Section */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 bg-yellow-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">💡</span>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-yellow-900">Tips for Success</h4>
            <ul className="text-sm text-yellow-700 mt-1 space-y-1">
              <li>• Upload projects as ZIP files with proper documentation</li>
              <li>• Choose the appropriate project guide from the dropdown</li>
              <li>• For internship certificates, upload PDF, JPG, or PNG files</li>
              <li>• Check back regularly for teacher feedback and status updates</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentHome;