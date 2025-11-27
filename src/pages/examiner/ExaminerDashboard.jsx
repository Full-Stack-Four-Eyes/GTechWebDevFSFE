import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, getDoc, doc, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { ClipboardCheck, Clock } from 'lucide-react';
import { getUserData } from '../../services/firestoreHelpers';

function ExaminerDashboard() {
  const { userData, userRole } = useAuth();
  const navigate = useNavigate();
  const [pendingEvaluations, setPendingEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvaluations();
  }, []);

  async function loadEvaluations() {
    try {
      const examinerType = userRole === 'internal_examiner' ? 'internal' : 'external';
      
      const evaluationsRef = collection(db, 'fyp_evaluations');
      const q = query(
        evaluationsRef,
        where('examiner_type', '==', examinerType),
        where('status', '==', 'pending'),
        orderBy('created_at', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const evaluationsData = await Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = { id: doc.id, ...doc.data() };
          
          // Get idea data
          if (data.idea_id) {
            const ideaDocRef = doc(db, 'fyp_ideas', data.idea_id);
            const ideaDoc = await getDoc(ideaDocRef);
            if (ideaDoc.exists()) {
              const idea = { id: ideaDoc.id, ...ideaDoc.data() };
              data.idea = idea;
              
              // Get student data
              if (idea.student_id) {
                const student = await getUserData(idea.student_id);
                data.idea.student = student;
              }
            }
          }
          
          return data;
        })
      );

      setPendingEvaluations(evaluationsData);
    } catch (error) {
      console.error('Error loading evaluations:', error);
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
        <h1 className="text-3xl font-bold text-gray-900">Examiner Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {userData?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Evaluations</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingEvaluations.length}</p>
            </div>
            <ClipboardCheck className="h-12 w-12 text-primary-600" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Evaluations</h2>
        {pendingEvaluations.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No pending evaluations</p>
        ) : (
          <div className="space-y-4">
            {pendingEvaluations.map((evaluation) => (
              <div
                key={evaluation.id}
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(`/examiner/evaluation/${evaluation.evaluation_type}/${evaluation.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{evaluation.idea?.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">Student: {evaluation.idea?.student?.name}</p>
                    <p className="text-sm text-gray-500 mt-2 capitalize">
                      Type: {evaluation.evaluation_type} Evaluation
                    </p>
                  </div>
                  <Clock className="h-5 w-5 text-yellow-500" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ExaminerDashboard;
