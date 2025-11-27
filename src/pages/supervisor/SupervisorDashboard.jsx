import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, getDoc, doc, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { FileText, CheckCircle, Clock } from 'lucide-react';
import { getUserData } from '../../services/firestoreHelpers';

function SupervisorDashboard() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [pendingIdeas, setPendingIdeas] = useState([]);
  const [pendingProposals, setPendingProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      // Get pending ideas
      const ideasRef = collection(db, 'fyp_ideas');
      const ideasQuery = query(
        ideasRef,
        where('supervisor_id', '==', userData.id),
        where('supervisor_status', '==', 'pending'),
        orderBy('created_at', 'desc')
      );
      const ideasSnapshot = await getDocs(ideasQuery);
      
      const ideasData = await Promise.all(
        ideasSnapshot.docs.map(async (doc) => {
          const data = { id: doc.id, ...doc.data() };
          if (data.student_id) {
            const student = await getUserData(data.student_id);
            data.student = student;
          }
          return data;
        })
      );

      // Get pending proposals
      const proposalsRef = collection(db, 'fyp_proposals');
      const proposalsQuery = query(
        proposalsRef,
        where('status', '==', 'pending'),
        orderBy('submitted_at', 'desc')
      );
      const proposalsSnapshot = await getDocs(proposalsQuery);
      
      const proposalsData = await Promise.all(
        proposalsSnapshot.docs.map(async (doc) => {
          const data = { id: doc.id, ...doc.data() };
          if (data.idea_id) {
            const ideaDocRef = doc(db, 'fyp_ideas', data.idea_id);
            const ideaDoc = await getDoc(ideaDocRef);
            if (ideaDoc.exists()) {
              const idea = { id: ideaDoc.id, ...ideaDoc.data() };
              data.idea = idea;
              if (idea.student_id) {
                const student = await getUserData(idea.student_id);
                data.idea.student = student;
              }
            }
          }
          return data;
        })
      );

      setPendingIdeas(ideasData);
      setPendingProposals(proposalsData);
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
        <h1 className="text-3xl font-bold text-gray-900">Supervisor Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {userData?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Ideas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingIdeas.length}</p>
            </div>
            <FileText className="h-12 w-12 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Proposals</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendingProposals.length}</p>
            </div>
            <FileText className="h-12 w-12 text-yellow-600" />
          </div>
        </div>

        <button
          onClick={() => navigate('/supervisor/idea-review')}
          className="card hover:shadow-lg transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Review Ideas</p>
              <p className="text-lg font-semibold text-gray-900 mt-2">Go to Reviews</p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </button>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Supervisor Selections</h2>
        {pendingIdeas.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No pending supervisor selections</p>
        ) : (
          <div className="space-y-4">
            {pendingIdeas.map((idea) => (
              <div key={idea.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{idea.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">Student: {idea.student?.name}</p>
                    <p className="text-sm text-gray-600">{idea.student?.email}</p>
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

export default SupervisorDashboard;
