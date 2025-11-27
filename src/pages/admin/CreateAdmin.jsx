import { useState } from 'react';
import { createAdminAccount } from '../../utils/createAdmin';
import { CheckCircle, AlertCircle } from 'lucide-react';

function CreateAdmin() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleCreateAdmin() {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await createAdminAccount();
      setResult(response);
    } catch (err) {
      setError(err.message || 'Failed to create admin account');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Create Admin Account</h1>
        <p className="text-gray-600 mt-2">Create the initial system administrator account</p>
      </div>

      <div className="card">
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Admin Credentials</h3>
            <div className="space-y-1 text-sm text-blue-800">
              <p><strong>Email:</strong> admin@lgu.com</p>
              <p><strong>Password:</strong> lgu12345</p>
            </div>
          </div>

          {result && result.success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-green-900">Success!</p>
                <p className="text-sm text-green-800 mt-1">{result.message}</p>
                <p className="text-sm text-green-700 mt-2">
                  You can now log in with the admin credentials above.
                </p>
              </div>
            </div>
          )}

          {result && !result.success && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-900">Notice</p>
                <p className="text-sm text-yellow-800 mt-1">{result.message}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Error</p>
                <p className="text-sm text-red-800 mt-1">{error}</p>
              </div>
            </div>
          )}

          <button
            onClick={handleCreateAdmin}
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Admin Account...' : 'Create Admin Account'}
          </button>

          <div className="text-sm text-gray-600 space-y-2">
            <p className="font-medium">Note:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>This will create the first admin account</li>
              <li>The account will be automatically approved</li>
              <li>You can only create this account once</li>
              <li>After creation, you can log in with the credentials above</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateAdmin;


