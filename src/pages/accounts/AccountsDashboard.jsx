import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getPendingClearances } from '../../services/clearanceService';
import { ClipboardCheck } from 'lucide-react';

function AccountsDashboard() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [pendingClearances, setPendingClearances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const data = await getPendingClearances('accounts');
      setPendingClearances(data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Accounts Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {userData?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Financial Clearances</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingClearances.length}</p>
            </div>
            <ClipboardCheck className="h-12 w-12 text-primary-600" />
          </div>
        </div>

        <button
          onClick={() => navigate('/accounts/financial-clearance')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Manage Clearances</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">Go to Clearances</p>
            </div>
            <ClipboardCheck className="h-12 w-12 text-green-600" />
          </div>
        </button>
      </div>
    </div>
  );
}

export default AccountsDashboard;

