import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Users, Settings, FileText, ClipboardCheck, TrendingUp, UserCheck } from 'lucide-react';

function AdminDashboard() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFYPs: 0,
    pendingClearances: 0,
    completedFYPs: 0,
    pendingApprovals: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const [usersSnapshot, fypsSnapshot, clearancesSnapshot, pendingUsersSnapshot] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'fyp_ideas')),
        getDocs(collection(db, 'degree_clearance')),
        getDocs(query(collection(db, 'users'), where('approval_status', '==', 'pending')))
      ]);

      const pendingClearances = clearancesSnapshot.docs.filter(
        doc => doc.data().overall_status === 'pending'
      ).length;

      setStats({
        totalUsers: usersSnapshot.size,
        totalFYPs: fypsSnapshot.size,
        pendingClearances: pendingClearances,
        completedFYPs: 0, // Would need to calculate from completed evaluations
        pendingApprovals: pendingUsersSnapshot.size
      });
    } catch (error) {
      console.error('Error loading stats:', error);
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
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {userData?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
            </div>
            <Users className="h-12 w-12 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Approvals</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingApprovals}</p>
            </div>
            <UserCheck className="h-12 w-12 text-orange-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total FYPs</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalFYPs}</p>
            </div>
            <FileText className="h-12 w-12 text-blue-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Clearances</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingClearances}</p>
            </div>
            <ClipboardCheck className="h-12 w-12 text-yellow-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button
          onClick={() => navigate('/admin/user-approvals')}
          className="card hover:shadow-lg transition-shadow text-left border-2 border-orange-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">User Approvals</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">Approve User Requests</p>
              {stats.pendingApprovals > 0 && (
                <p className="text-sm text-orange-600 mt-1">{stats.pendingApprovals} pending</p>
              )}
            </div>
            <UserCheck className="h-12 w-12 text-orange-600" />
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/users')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">User Management</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">Manage Users & Permissions</p>
            </div>
            <Users className="h-12 w-12 text-primary-600" />
          </div>
        </button>

        <button
          onClick={() => navigate('/admin/workflow')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Workflow Configuration</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">Configure Workflows</p>
            </div>
            <Settings className="h-12 w-12 text-primary-600" />
          </div>
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;
