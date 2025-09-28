import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Users, Eye, EyeOff, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { authAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const TeacherRegistrationPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  // Department options (matching student form)
  const departments = [
    'Computer Science & Engineering',
    'Electrical Engineering',
    'Electronics & Computer Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Mechatronics Engineering',
    'Automation & Robotics',
    'Artifical Intelligence & Data Science',
    'Basic Science & Humanities'
  ];


  const password = watch('password');

  // Password strength validation rules
  const passwordRules = [
    { test: (pwd) => pwd?.length >= 8, message: 'At least 8 characters' },
    { test: (pwd) => /[a-z]/.test(pwd), message: 'One lowercase letter' },
    { test: (pwd) => /[A-Z]/.test(pwd), message: 'One uppercase letter' },
    { test: (pwd) => /\d/.test(pwd), message: 'One number' },
    { test: (pwd) => /[!@#$%^&*]/.test(pwd), message: 'One special character (!@#$%^&*)' },
  ];

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };

    const passedRules = passwordRules.filter(rule => rule.test(pwd)).length;

    if (passedRules <= 2) return { score: passedRules, label: 'Weak', color: 'red' };
    if (passedRules <= 3) return { score: passedRules, label: 'Fair', color: 'yellow' };
    if (passedRules <= 4) return { score: passedRules, label: 'Good', color: 'blue' };
    return { score: passedRules, label: 'Strong', color: 'green' };
  };

  const passwordStrength = getPasswordStrength(password);

  const onSubmit = async (data) => {
    setIsSubmitting(true);

    try {
      const response = await authAPI.registerTeacher(data);

      if (response.data.success) {
        setRegistrationSuccess(true);
        toast.success('Registration successful! Your account is pending verification.');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      const errors = error.response?.data?.errors;

      if (errors && Array.isArray(errors)) {
        errors.forEach(err => toast.error(err));
      } else {
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (registrationSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Registration Successful!</h1>
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <p className="text-gray-600 mb-4">
                Your teacher account has been created successfully. Your account is currently pending verification by an administrator.
              </p>
              <p className="text-sm text-gray-500 mb-6">
                You will be able to login once your account is verified by an administrator. Please contact your institution for account activation.
              </p>
              <Link
                to="/login"
                className="btn btn-primary w-full"
              >
                Go to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link
            to="/login"
            className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Login
          </Link>
          <div className="mx-auto h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center mb-4">
            <Users className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Registration</h1>
          <p className="mt-2 text-gray-600">Create your teacher account</p>
        </div>

        {/* Registration Form */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Employee ID */}
            <div className="form-group">
              <label className="form-label">Employee ID</label>
              <input
                type="text"
                className="input"
                placeholder="Enter your employee ID (e.g., SIT1234)"
                {...register('employeeId', {
                  required: 'Employee ID is required',
                  pattern: {
                    value: /^SIT\d{4}$/,
                    message: 'Employee ID must be in format SIT followed by 4 digits (e.g., SIT1234)'
                  }
                })}
              />
              {errors.employeeId && (
                <p className="form-error">{errors.employeeId.message}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                Format: SIT followed by 4 digits (e.g., SIT1234)
              </p>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="First name"
                  {...register('firstName', {
                    required: 'First name is required',
                    minLength: { value: 2, message: 'Must be at least 2 characters' },
                    maxLength: { value: 50, message: 'Must not exceed 50 characters' }
                  })}
                />
                {errors.firstName && (
                  <p className="form-error">{errors.firstName.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Last name"
                  {...register('lastName', {
                    required: 'Last name is required',
                    minLength: { value: 2, message: 'Must be at least 2 characters' },
                    maxLength: { value: 50, message: 'Must not exceed 50 characters' }
                  })}
                />
                {errors.lastName && (
                  <p className="form-error">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="input"
                placeholder="your.email@institution.edu"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Please enter a valid email address'
                  }
                })}
              />
              {errors.email && (
                <p className="form-error">{errors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="input"
                placeholder="Enter your 10-digit phone number"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^\d{10}$/,
                    message: 'Phone number must be exactly 10 digits'
                  }
                })}
              />
              {errors.phone && (
                <p className="form-error">{errors.phone.message}</p>
              )}
            </div>

            {/* Department */}
            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                className="input"
                {...register('department', {
                  required: 'Department is required'
                })}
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

            {/* Experience and Joining Year */}
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Experience (Years)</label>
                <input
                  type="number"
                  className="input"
                  placeholder="0"
                  {...register('experience', {
                    required: 'Experience is required',
                    min: { value: 0, message: 'Experience cannot be negative' },
                    max: { value: 50, message: 'Invalid experience' }
                  })}
                />
                {errors.experience && (
                  <p className="form-error">{errors.experience.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Joining Year</label>
                <input
                  type="number"
                  className="input"
                  placeholder="2020"
                  {...register('joiningYear', {
                    required: 'Joining year is required',
                    min: { value: 1990, message: 'Invalid year' },
                    max: { value: 2030, message: 'Invalid year' }
                  })}
                />
                {errors.joiningYear && (
                  <p className="form-error">{errors.joiningYear.message}</p>
                )}
              </div>
            </div>

            {/* Qualifications */}
            <div className="form-group">
              <label className="form-label">Qualifications</label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Ph.D. in Computer Science, M.Tech in AI"
                {...register('qualifications', {
                  required: 'Qualifications are required',
                  minLength: { value: 5, message: 'Must be at least 5 characters' },
                  maxLength: { value: 200, message: 'Must not exceed 200 characters' }
                })}
              />
              {errors.qualifications && (
                <p className="form-error">{errors.qualifications.message}</p>
              )}
            </div>

            {/* Specialization */}
            <div className="form-group">
              <label className="form-label">Specialization (Optional)</label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Machine Learning, Database Systems"
                {...register('specialization')}
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="Create a strong password"
                  {...register('password', {
                    required: 'Password is required',
                    validate: (value) => {
                      const failedRules = passwordRules.filter(rule => !rule.test(value));
                      if (failedRules.length > 0) {
                        return `Password must meet all requirements`;
                      }
                      return true;
                    }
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

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">Password strength:</span>
                    <span className={`text-xs font-medium text-${passwordStrength.color}-600`}>
                      {passwordStrength.label}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full bg-${passwordStrength.color}-500 transition-all duration-300`}
                      style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Password Requirements */}
              {password && (
                <div className="mt-2 space-y-1">
                  {passwordRules.map((rule, index) => {
                    const passed = rule.test(password);
                    return (
                      <div key={index} className="flex items-center text-xs">
                        {passed ? (
                          <CheckCircle className="h-3 w-3 text-green-500 mr-2" />
                        ) : (
                          <XCircle className="h-3 w-3 text-gray-300 mr-2" />
                        )}
                        <span className={passed ? 'text-green-600' : 'text-gray-500'}>
                          {rule.message}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {errors.password && (
                <p className="form-error">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="Confirm your password"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === password || 'Passwords do not match'
                  })}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="form-error">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary w-full h-11 text-base font-medium"
            >
              {isSubmitting ? (
                <LoadingSpinner size="sm" text="Creating Account..." />
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
              Sign in here
            </Link>
          </p>
        </div>

        {/* Information Box */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Important Note:</h4>
          <p className="text-sm text-blue-700">
            After registration, your account will need to be verified by an administrator before you can login.
            Please contact your institution for account activation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TeacherRegistrationPage;