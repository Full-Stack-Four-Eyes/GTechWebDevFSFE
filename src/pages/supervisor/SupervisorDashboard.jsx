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
      if (!userData?.id) {
        console.warn('User data ID not available');
        setLoading(false);
        return;
      }

      // Get pending ideas - query without orderBy to avoid composite index requirement
      const ideasRef = collection(db, 'fyp_ideas');
      let ideasQuery = query(
        ideasRef,
        where('supervisor_id', '==', userData.id),
        where('supervisor_status', '==', 'pending')
      );
      
      let ideasSnapshot;
      try {
        ideasSnapshot = await getDocs(ideasQuery);
      } catch (error) {
        console.warn('Query with multiple where clauses failed, trying fallback:', error);
        // Fallback: get all ideas and filter in JavaScript
        const allIdeasRef = collection(db, 'fyp_ideas');
        const allIdeasSnapshot = await getDocs(allIdeasRef);
        const allIdeas = allIdeasSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        ideasSnapshot = {
          docs: allIdeas
            .filter(idea => idea.supervisor_id === userData.id && idea.supervisor_status === 'pending')
            .map(idea => ({ id: idea.id, data: () => idea }))
        };
      }
      
      const ideasData = await Promise.all(
        ideasSnapshot.docs.map(async (doc) => {
          const data = doc.data ? doc.data() : { id: doc.id, ...doc };
          if (data.student_id) {
            const student = await getUserData(data.student_id);
            data.student = student;
          }
          return { id: doc.id, ...data };
        })
      );

      // Sort by created_at in JavaScript
      ideasData.sort((a, b) => {
        const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
        const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
        return bTime - aTime;
      });

      // Get pending proposals - query without orderBy to avoid composite index requirement
      const proposalsRef = collection(db, 'fyp_proposals');
      let proposalsQuery = query(
        proposalsRef,
        where('status', '==', 'pending')
      );
      
      let proposalsSnapshot;
      try {
        proposalsSnapshot = await getDocs(proposalsQuery);
      } catch (error) {
        console.warn('Proposals query failed, trying fallback:', error);
        // Fallback: get all proposals and filter in JavaScript
        const allProposalsRef = collection(db, 'fyp_proposals');
        const allProposalsSnapshot = await getDocs(allProposalsRef);
        const allProposals = allProposalsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        proposalsSnapshot = {
          docs: allProposals
            .filter(proposal => proposal.status === 'pending')
            .map(proposal => ({ id: proposal.id, data: () => proposal }))
        };
      }
      
      const proposalsData = await Promise.all(
        proposalsSnapshot.docs.map(async (doc) => {
          const data = doc.data ? doc.data() : { id: doc.id, ...doc };
          if (data.idea_id) {
            try {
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
            } catch (err) {
              console.error('Error loading idea for proposal:', err);
            }
          }
          return { id: doc.id, ...data };
        })
      );

      // Sort proposals by submitted_at in JavaScript
      proposalsData.sort((a, b) => {
        const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
        const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
        return bTime - aTime;
      });

      setPendingIdeas(ideasData);
      setPendingProposals(proposalsData);
    } catch (error) {
      console.error('Error loading data:', error);
      setPendingIdeas([]);
      setPendingProposals([]);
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Supervisor Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Welcome, {userData?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Ideas</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{pendingIdeas.length}</p>
            </div>
            <FileText className="h-12 w-12 text-primary-600 dark:text-primary-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Proposals</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{pendingProposals.length}</p>
            </div>
            <FileText className="h-12 w-12 text-yellow-600 dark:text-yellow-400" />
          </div>
        </div>

        <button
          onClick={() => navigate('/supervisor/idea-review')}
          className="card hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Review Ideas</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-2">Go to Reviews</p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
          </div>
        </button>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Pending Supervisor Selections</h2>
        {pendingIdeas.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pending supervisor selections</p>
        ) : (
          <div className="space-y-4">
            {pendingIdeas.map((idea) => (
              <div key={idea.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{idea.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {idea.student?.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{idea.student?.email}</p>
                  </div>
                  <Clock className="h-5 w-5 text-yellow-500 dark:text-yellow-400" />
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
