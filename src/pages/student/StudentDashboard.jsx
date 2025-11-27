import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FileText, 
  UserCheck, 
  ClipboardCheck, 
  GraduationCap,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';
import { getStudentFYPIdeas } from '../../services/fypService';
import { getClearanceStatus } from '../../services/clearanceService';

function StudentDashboard() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [fypIdeas, setFypIdeas] = useState([]);
  const [clearanceStatus, setClearanceStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      if (userData?.id) {
        const [ideas, clearance] = await Promise.all([
          getStudentFYPIdeas(userData.id),
          getClearanceStatus(userData.id)
        ]);
        setFypIdeas(ideas || []);
        setClearanceStatus(clearance);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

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
        <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {userData?.name}</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('/student/fyp-submission')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <FileText className="h-8 w-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900">Submit FYP Idea</h3>
          <p className="text-sm text-gray-600 mt-1">Submit your project idea</p>
        </button>

        <button
          onClick={() => navigate('/student/supervisor-selection')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <UserCheck className="h-8 w-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900">Select Supervisor</h3>
          <p className="text-sm text-gray-600 mt-1">Choose your supervisor</p>
        </button>

        <button
          onClick={() => navigate('/student/fyp-tracking')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <ClipboardCheck className="h-8 w-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900">Track FYP</h3>
          <p className="text-sm text-gray-600 mt-1">View your progress</p>
        </button>

        <button
          onClick={() => navigate('/student/degree-clearance')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <GraduationCap className="h-8 w-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900">Degree Clearance</h3>
          <p className="text-sm text-gray-600 mt-1">Check clearance status</p>
        </button>
      </div>

      {/* FYP Ideas Status */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My FYP Ideas</h2>
        {fypIdeas.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No FYP ideas submitted yet</p>
        ) : (
          <div className="space-y-4">
            {fypIdeas.map((idea) => (
              <div key={idea.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{idea.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{idea.description}</p>
                    <div className="flex items-center space-x-4 mt-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(idea.status)}`}>
                        {idea.status}
                      </span>
                      {idea.supervisor_status && (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(idea.supervisor_status)}`}>
                          Supervisor: {idea.supervisor_status}
                        </span>
                      )}
                    </div>
                  </div>
                  {getStatusIcon(idea.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Degree Clearance Status */}
      {clearanceStatus && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Degree Clearance Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Department</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.department_status)}</div>
              <p className="text-xs text-gray-500 mt-1 capitalize">{clearanceStatus.department_status}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Academic</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.academic_status)}</div>
              <p className="text-xs text-gray-500 mt-1 capitalize">{clearanceStatus.academic_status}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Student Affairs</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.student_affairs_status)}</div>
              <p className="text-xs text-gray-500 mt-1 capitalize">{clearanceStatus.student_affairs_status}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Accounts</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.accounts_status)}</div>
              <p className="text-xs text-gray-500 mt-1 capitalize">{clearanceStatus.accounts_status}</p>
            </div>
          </div>
          {clearanceStatus.overall_status === 'approved' && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">✓ Degree Completion Confirmed!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;

