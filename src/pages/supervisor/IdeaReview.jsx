import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { createNotification } from '../../services/notificationService';
import { getUserData } from '../../services/firestoreHelpers';

function IdeaReview() {
  const { userData } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    loadIdeas();
  }, []);

  async function loadIdeas() {
    try {
      const ideasRef = collection(db, 'fyp_ideas');
      const q = query(
        ideasRef,
        where('supervisor_id', '==', userData.id),
        orderBy('created_at', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const ideasData = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = { id: docSnap.id, ...docSnap.data() };
          if (data.student_id) {
            const student = await getUserData(data.student_id);
            data.student = student;
          }
          return data;
        })
      );

      setIdeas(ideasData);
    } catch (error) {
      console.error('Error loading ideas:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(ideaId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      
      const ideaRef = doc(db, 'fyp_ideas', ideaId);
      await updateDoc(ideaRef, {
        supervisor_status: status,
        supervisor_remarks: remarks,
        supervisor_updated_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });

      // Notify student
      const idea = ideas.find(i => i.id === ideaId);
      await createNotification(
        idea.student_id,
        `FYP Idea ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your supervisor has ${action === 'approve' ? 'approved' : 'rejected'} your FYP idea: ${idea.title}`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedIdea(null);
      setRemarks('');
      loadIdeas();
    } catch (error) {
      console.error('Error updating idea:', error);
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
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Review FYP Ideas</h1>
        <p className="text-gray-600 mt-2">Review and approve/reject student FYP ideas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Reviews</h2>
          <div className="space-y-4">
            {ideas.filter(i => i.supervisor_status === 'pending').map((idea) => (
              <div
                key={idea.id}
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedIdea(idea)}
              >
                <h3 className="font-semibold text-gray-900">{idea.title}</h3>
                <p className="text-sm text-gray-600 mt-1">Student: {idea.student?.name}</p>
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{idea.description}</p>
              </div>
            ))}
          </div>
        </div>

        {selectedIdea && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Review Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">{selectedIdea.title}</h3>
                <p className="text-sm text-gray-600 mt-1">Student: {selectedIdea.student?.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Description:</p>
                <p className="text-sm text-gray-600 mt-1">{selectedIdea.description}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Objectives:</p>
                <p className="text-sm text-gray-600 mt-1">{selectedIdea.objectives}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Technologies:</p>
                <p className="text-sm text-gray-600 mt-1">{selectedIdea.technologies}</p>
              </div>

              <div>
                <label className="label">Remarks</label>
                <textarea
                  className="input-field"
                  rows="3"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter your remarks"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => handleApproveReject(selectedIdea.id, 'approve')}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleApproveReject(selectedIdea.id, 'reject')}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default IdeaReview;
