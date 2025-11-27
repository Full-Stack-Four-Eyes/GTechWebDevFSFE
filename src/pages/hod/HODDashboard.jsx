import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { UserCheck, ClipboardCheck } from 'lucide-react';
import { getUserData } from '../../services/firestoreHelpers';

function HODDashboard() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [pendingClearances, setPendingClearances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Get pending enrollments
      const ideasRef = collection(db, 'fyp_ideas');
      const enrollmentsQuery = query(
        ideasRef,
        where('supervisor_status', '==', 'approved'),
        where('enrollment_status', '==', 'pending'),
        orderBy('created_at', 'desc')
      );
      const enrollmentsSnapshot = await getDocs(enrollmentsQuery);
      
      const enrollmentsData = await Promise.all(
        enrollmentsSnapshot.docs.map(async (doc) => {
          const data = { id: doc.id, ...doc.data() };
          if (data.student_id) {
            const student = await getUserData(data.student_id);
            data.student = student;
          }
          if (data.supervisor_id) {
            const supervisor = await getUserData(data.supervisor_id);
            data.supervisor = supervisor;
          }
          return data;
        })
      );

      // Get pending clearances
      const clearancesRef = collection(db, 'degree_clearance');
      const clearancesQuery = query(
        clearancesRef,
        where('department_status', '==', 'pending'),
        orderBy('created_at', 'desc')
      );
      const clearancesSnapshot = await getDocs(clearancesQuery);
      
      const clearancesData = await Promise.all(
        clearancesSnapshot.docs.map(async (doc) => {
          const data = { id: doc.id, ...doc.data() };
          if (data.student_id) {
            const student = await getUserData(data.student_id);
            data.student = student;
          }
          return data;
        })
      );

      setPendingEnrollments(enrollmentsData);
      setPendingClearances(clearancesData);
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
        <h1 className="text-3xl font-bold text-gray-900">HOD Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {userData?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Enrollments</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingEnrollments.length}</p>
            </div>
            <UserCheck className="h-12 w-12 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Clearances</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingClearances.length}</p>
            </div>
            <ClipboardCheck className="h-12 w-12 text-yellow-600" />
          </div>
        </div>
      </div>

      <button
        onClick={() => navigate('/hod/enrollment-approval')}
        className="card hover:shadow-lg transition-shadow text-left w-full"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Manage Enrollments</p>
            <p className="text-lg font-semibold text-gray-900 mt-2">Go to Enrollment Approval</p>
          </div>
          <UserCheck className="h-12 w-12 text-green-600" />
        </div>
      </button>
    </div>
  );
}

export default HODDashboard;
