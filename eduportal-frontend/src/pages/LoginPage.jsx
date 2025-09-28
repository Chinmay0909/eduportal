// Updated: All password validation removed from frontend
import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, GraduationCap, Users, Shield } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('student');
  const { login, isAuthenticated, user, loading } = useAuth();

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      // This will be handled by the Navigate component below
    }
  }, [isAuthenticated, user]);

  // Reset form when role changes
  useEffect(() => {
    reset();
  }, [selectedRole, reset]);

  if (isAuthenticated && user) {
    const roleRedirects = {
      administrator: '/admin',
      teacher: '/teacher',
      student: '/student'
    };
    return <Navigate to={roleRedirects[user.role]} replace />;
  }

  const onSubmit = async (data) => {
    const credentials = {
      username: data.username,
      password: data.password,
      role: selectedRole
    };

    const result = await login(credentials);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.first_name}!`);
    } else {
      toast.error(result.message);
    }
  };

  const roleOptions = [
    {
      id: 'student',
      label: 'Student',
      icon: GraduationCap,
      description: 'Access your projects and internships',
      usernameLabel: 'Student ID',
      passwordLabel: 'Mobile Number'
    },
    {
      id: 'teacher',
      label: 'Teacher',
      icon: Users,
      description: 'Review and manage student submissions',
      usernameLabel: 'Employee ID or Email',
      passwordLabel: 'Password'
    },
    {
      id: 'administrator',
      label: 'Administrator',
      icon: Shield,
      description: 'Manage users and system settings',
      usernameLabel: 'Email Address',
      passwordLabel: 'Password'
    }
  ];

  const currentRole = roleOptions.find(role => role.id === selectedRole);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center mb-4">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">SIT Report Repository</h1>
          <p className="mt-2 text-gray-600">Sign in to your account</p>
        </div>

        {/* Role Selection */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Select your role</h3>
          <div className="grid grid-cols-1 gap-3">
            {roleOptions.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    selectedRole === role.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <Icon className={`h-5 w-5 mt-0.5 ${
                      selectedRole === role.id ? 'text-primary-600' : 'text-gray-400'
                    }`} />
                    <div>
                      <h4 className={`font-medium ${
                        selectedRole === role.id ? 'text-primary-900' : 'text-gray-900'
                      }`}>
                        {role.label}
                      </h4>
                      <p className={`text-sm ${
                        selectedRole === role.id ? 'text-primary-600' : 'text-gray-500'
                      }`}>
                        {role.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Login Form */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Username Field */}
            <div className="form-group">
              <label className="form-label">
                {currentRole.usernameLabel}
              </label>
              <input
                type={selectedRole === 'administrator' ? 'email' : selectedRole === 'student' ? 'tel' : 'text'}
                className="input"
                placeholder={`Enter your ${currentRole.usernameLabel.toLowerCase()}`}
                {...register('username', {
                  required: `${currentRole.usernameLabel} is required`,
                  ...(selectedRole === 'student' && {
                    pattern: {
                      value: /^\d{10}$/,
                      message: 'Student ID must be exactly 10 digits'
                    }
                  }),
                  ...(selectedRole === 'administrator' && {
                    pattern: {
                      value: /^([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\d{10})$/i,
                      message: 'Please enter a valid email address or 10-digit PRN'
                    }
                  }),
                  ...(selectedRole === 'teacher' && {
                    pattern: {
                      value: /^([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|SIT\d{4})$/i,
                      message: 'Please enter a valid email address or Employee ID (SIT followed by 4 digits)'
                    }
                  })
                })}
              />
              {errors.username && (
                <p className="form-error">{errors.username.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label className="form-label">
                {currentRole.passwordLabel}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder={`Enter your ${currentRole.passwordLabel.toLowerCase()}`}
                  {...register('password', {
                    required: `${currentRole.passwordLabel} is required`
                  })}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="form-error">{errors.password.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full h-11 text-base font-medium"
            >
              {loading ? (
                <LoadingSpinner size="sm" text="Signing in..." />
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        {/* Demo Credentials
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">Demo Credentials:</h4>
          <div className="space-y-1 text-sm text-yellow-700">
            <p><strong>Admin:</strong> admin@eduportal.com / password</p>
            <p><strong>Student:</strong> [Student ID] / [Mobile Number]</p>
            <p><strong>Teacher:</strong> [Employee ID/Email] / [Password]</p>
          </div>
        </div> */}

        {/* Registration Links */}
        <div className="mt-6 text-center space-y-2">
          <p className="text-sm text-gray-600">
            New student?{' '}
            <Link to="/register/student" className="text-primary-600 hover:text-primary-700 font-medium">
              Create student account
            </Link>
          </p>
          <p className="text-sm text-gray-600">
            New teacher?{' '}
            <Link to="/register/teacher" className="text-primary-600 hover:text-primary-700 font-medium">
              Create teacher account
            </Link>
          </p>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            EduPortal - Educational Management System
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;