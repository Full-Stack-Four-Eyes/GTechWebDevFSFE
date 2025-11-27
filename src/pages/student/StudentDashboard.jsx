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
  XCircle,
  Upload
} from 'lucide-react';
import { getStudentFYPIdeas } from '../../services/fypService';
import { getClearanceStatus } from '../../services/clearanceService';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';

function StudentDashboard() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [fypIdeas, setFypIdeas] = useState([]);
  const [clearanceStatus, setClearanceStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [userData?.id]);

  // Reload data when returning to this page
  useEffect(() => {
    const handleFocus = () => {
      if (userData?.id) {
        loadData();
      }
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [userData?.id]);

  async function loadData() {
    try {
      if (!userData?.id) {
        console.warn('User data ID not available');
        setLoading(false);
        return;
      }
      
      console.log('Loading data for student ID:', userData.id);
      const [ideas, clearance] = await Promise.all([
        getStudentFYPIdeas(userData.id),
        getClearanceStatus(userData.id)
      ]);
      
      // Load proposal and SRS data for each idea
      const ideasWithDocs = await Promise.all((ideas || []).map(async (idea) => {
        try {
          // Load proposal
          const proposalQuery = query(
            collection(db, 'fyp_proposals'),
            where('idea_id', '==', idea.id)
          );
          const proposalSnapshot = await getDocs(proposalQuery);
          if (!proposalSnapshot.empty) {
            const proposals = proposalSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            proposals.sort((a, b) => {
              const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
              const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
              return bTime - aTime;
            });
            idea.proposal = proposals[0];
          }
          
          // Load SRS
          const srsQuery = query(
            collection(db, 'fyp_srs'),
            where('idea_id', '==', idea.id)
          );
          const srsSnapshot = await getDocs(srsQuery);
          if (!srsSnapshot.empty) {
            const srsList = srsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            srsList.sort((a, b) => {
              const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
              const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
              return bTime - aTime;
            });
            idea.srs = srsList[0];
          }
        } catch (err) {
          console.warn('Error loading documents for idea:', err);
        }
        return idea;
      }));
      
      console.log('Loaded FYP ideas with documents:', ideasWithDocs);
      setFypIdeas(ideasWithDocs);
      setClearanceStatus(clearance);
    } catch (error) {
      console.error('Error loading data:', error);
      setFypIdeas([]);
      setClearanceStatus(null);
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
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
      case 'rejected':
        return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
      default:
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300';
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Student Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Welcome back, {userData?.name}</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('/student/fyp-submission')}
          className="card hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow text-left"
        >
          <FileText className="h-8 w-8 text-primary-600 dark:text-primary-400 mb-3" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Submit FYP Idea</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Submit your project idea</p>
        </button>

        <button
          onClick={() => navigate('/student/supervisor-selection')}
          className="card hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow text-left"
        >
          <UserCheck className="h-8 w-8 text-primary-600 dark:text-primary-400 mb-3" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Select Supervisor</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Choose your supervisor</p>
        </button>

        <button
          onClick={() => navigate('/student/fyp-tracking')}
          className="card hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow text-left"
        >
          <ClipboardCheck className="h-8 w-8 text-primary-600 dark:text-primary-400 mb-3" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Track FYP</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">View your progress</p>
        </button>

        <button
          onClick={() => navigate('/student/degree-clearance')}
          className="card hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow text-left"
        >
          <GraduationCap className="h-8 w-8 text-primary-600 dark:text-primary-400 mb-3" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">Degree Clearance</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Check clearance status</p>
        </button>
      </div>

      {/* FYP Ideas Status */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">My FYP Ideas</h2>
        {fypIdeas.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">No FYP ideas submitted yet</p>
        ) : (
          <div className="space-y-4">
            {fypIdeas.map((idea) => (
              <div key={idea.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{idea.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{idea.description}</p>
                    <div className="flex items-center space-x-4 mt-3 flex-wrap gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(idea.status)}`}>
                        Idea: {idea.status}
                      </span>
                      {idea.supervisor_status && (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(idea.supervisor_status)}`}>
                          Supervisor: {idea.supervisor_status}
                        </span>
                      )}
                      {idea.enrollment_status && (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(idea.enrollment_status)}`}>
                          Enrollment: {idea.enrollment_status}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {idea.enrollment_status === 'approved' && (!idea.proposal || idea.proposal?.status === 'rejected') && (
                        <button
                          onClick={() => navigate('/student/proposal-upload')}
                          className="text-xs px-3 py-1 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors flex items-center space-x-1"
                        >
                          <Upload className="h-3 w-3" />
                          <span>Upload Proposal</span>
                        </button>
                      )}
                      {idea.proposal?.status === 'approved' && (!idea.srs || idea.srs?.status === 'rejected') && (
                        <button
                          onClick={() => navigate('/student/srs-upload')}
                          className="text-xs px-3 py-1 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors flex items-center space-x-1"
                        >
                          <Upload className="h-3 w-3" />
                          <span>Upload SRS</span>
                        </button>
                      )}
                      {idea.srs?.status === 'approved' && (
                        <button
                          onClick={() => navigate('/student/final-document-upload')}
                          className="text-xs px-3 py-1 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors flex items-center space-x-1"
                        >
                          <Upload className="h-3 w-3" />
                          <span>Upload Final Document</span>
                        </button>
                      )}
                      {idea.supervisor_status === 'approved' && idea.enrollment_status === 'pending' && (
                        <p className="text-xs text-yellow-600 dark:text-yellow-400 px-3 py-1 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                          Waiting for HOD enrollment approval
                        </p>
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
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Degree Clearance Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Department</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.department_status)}</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 capitalize">{clearanceStatus.department_status}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Academic</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.academic_status)}</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 capitalize">{clearanceStatus.academic_status}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Student Affairs</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.student_affairs_status)}</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 capitalize">{clearanceStatus.student_affairs_status}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">Accounts</p>
              <div className="mt-2">{getStatusIcon(clearanceStatus.accounts_status)}</div>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 capitalize">{clearanceStatus.accounts_status}</p>
            </div>
          </div>
          {clearanceStatus.overall_status === 'approved' && (
            <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-green-800 dark:text-green-300 font-medium">✓ Degree Completion Confirmed!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;

