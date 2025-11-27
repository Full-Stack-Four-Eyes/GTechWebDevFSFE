import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (userRole && !authLoading) {
      navigate(getDashboardPath(userRole));
    }
  }, [userRole, navigate, authLoading]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      // Navigation will happen via useEffect when userRole is set
    } catch (err) {
      // Check if error is about pending approval
      if (err.message && err.message.includes('pending admin approval')) {
        setError('Your account is pending admin approval. Please wait for an administrator to approve your account before logging in.');
      } else {
        setError(err.message || 'Failed to sign in');
      }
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 px-4">
      <div className="max-w-md w-full">
        <div className="card">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <GraduationCap className="h-16 w-16 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">LGU GradFlow</h1>
            <p className="text-gray-600">Lahore Garrison University</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 space-y-3 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                Register
              </Link>
            </p>
            <p className="text-xs text-gray-500">
              Need to create admin account?{' '}
              <Link to="/create-admin" className="text-primary-600 hover:text-primary-700 font-medium">
                Create Admin
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

