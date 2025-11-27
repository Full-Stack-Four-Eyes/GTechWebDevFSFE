import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap } from 'lucide-react';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    student_id: '',
    department: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (userRole && !authLoading) {
      navigate(getDashboardPath(userRole));
    }
  }, [userRole, navigate, authLoading]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const result = await signup(formData.email, formData.password, {
        name: formData.name,
        role: formData.role,
        student_id: formData.student_id || null,
        department: formData.department || null
      });
      
      // If not a student, show pending approval message
      if (result.approvalStatus === 'pending') {
        setError('');
        // Show success message for pending approval
        const message = `Account created successfully!\n\nYour account is pending admin approval. You will receive a notification once an administrator approves your account. You will not be able to login until your account is approved.`;
        alert(message);
        navigate('/login');
      }
      // Students will navigate automatically via useEffect
    } catch (err) {
      setError(err.message || 'Failed to create account');
      setLoading(false);
    }
  }

  function getDashboardPath(role) {
    const paths = {
      student: '/student',
      supervisor: '/supervisor',
      internal_examiner: '/examiner',
      external_examiner: '/examiner',
      hod: '/hod',
      dean: '/dean',
      student_affairs: '/student-affairs',
      accounts: '/accounts',
      admin: '/admin'
    };
    return paths[role] || '/login';
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 px-4 py-12">
      <div className="max-w-md w-full">
        <div className="card">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <GraduationCap className="h-16 w-16 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
            <p className="text-gray-600">Join LGU GradFlow</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input
                type="text"
                name="name"
                className="input-field"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="label">Email</label>
              <input
                type="email"
                name="email"
                className="input-field"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="label">Role</label>
              <select
                name="role"
                className="input-field"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="student">Student</option>
                <option value="supervisor">Supervisor</option>
                <option value="internal_examiner">Internal Examiner</option>
                <option value="external_examiner">External Examiner</option>
                <option value="hod">HOD</option>
                <option value="dean">Dean</option>
                <option value="student_affairs">Student Affairs</option>
                <option value="accounts">Accounts</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {formData.role === 'student' && (
              <div>
                <label className="label">Student ID</label>
                <input
                  type="text"
                  name="student_id"
                  className="input-field"
                  value={formData.student_id}
                  onChange={handleChange}
                  placeholder="Enter your student ID"
                />
              </div>
            )}

            <div>
              <label className="label">Department</label>
              <input
                type="text"
                name="department"
                className="input-field"
                value={formData.department}
                onChange={handleChange}
                placeholder="Enter your department"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                name="password"
                className="input-field"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Create a password"
              />
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="input-field"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;

