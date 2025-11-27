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
      if (!userData?.id) {
        console.warn('User data ID not available');
        setLoading(false);
        return;
      }

      const ideasRef = collection(db, 'fyp_ideas');
      
      // Get all ideas that are either:
      // 1. Assigned to this supervisor (supervisor_id == userData.id)
      // 2. Or have no supervisor yet and need review (supervisor_id is null/undefined and supervisor_status is pending)
      let snapshot;
      try {
        // Try to get ideas assigned to this supervisor
        const assignedQuery = query(
          ideasRef,
          where('supervisor_id', '==', userData.id)
        );
        const assignedSnapshot = await getDocs(assignedQuery);
        
        // Also get all ideas to filter for unassigned ones
        const allIdeasSnapshot = await getDocs(ideasRef);
        const allIdeas = allIdeasSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Combine: assigned to this supervisor OR unassigned pending ideas
        const assignedIds = new Set(assignedSnapshot.docs.map(doc => doc.id));
        const unassignedIdeas = allIdeas.filter(idea => 
          !idea.supervisor_id && 
          idea.supervisor_status === 'pending' &&
          (idea.status === 'pending' || idea.status === 'approved')
        );
        
        // Combine both sets
        const allRelevantIdeas = [
          ...assignedSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })),
          ...unassignedIdeas
        ];
        
        snapshot = {
          docs: allRelevantIdeas.map(idea => ({
            id: idea.id,
            data: () => idea
          }))
        };
      } catch (error) {
        console.warn('Query failed, using fallback:', error);
        // Fallback: get all ideas and filter in JavaScript
        const allIdeasSnapshot = await getDocs(ideasRef);
        const allIdeas = allIdeasSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        const relevantIdeas = allIdeas.filter(idea => 
          (idea.supervisor_id === userData.id) ||
          (!idea.supervisor_id && idea.supervisor_status === 'pending' && 
           (idea.status === 'pending' || idea.status === 'approved'))
        );
        
        snapshot = {
          docs: relevantIdeas.map(idea => ({
            id: idea.id,
            data: () => idea
          }))
        };
      }
      
      const ideasData = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = docSnap.data ? docSnap.data() : { id: docSnap.id, ...docSnap };
          if (data.student_id) {
            const student = await getUserData(data.student_id);
            data.student = student;
          }
          return { id: docSnap.id, ...data };
        })
      );

      // Sort by created_at in JavaScript
      ideasData.sort((a, b) => {
        const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
        const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
        return bTime - aTime;
      });

      setIdeas(ideasData);
    } catch (error) {
      console.error('Error loading ideas:', error);
      setIdeas([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(ideaId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      const idea = ideas.find(i => i.id === ideaId);
      
      const ideaRef = doc(db, 'fyp_ideas', ideaId);
      const updateData = {
        supervisor_status: status,
        supervisor_remarks: remarks,
        supervisor_updated_at: serverTimestamp(),
        updated_at: serverTimestamp()
      };
      
      // If approving and idea doesn't have a supervisor yet, assign this supervisor
      if (action === 'approve' && !idea.supervisor_id) {
        updateData.supervisor_id = userData.id;
        // Also update idea status to approved when supervisor approves
        updateData.status = 'approved';
      }
      
      await updateDoc(ideaRef, updateData);

      // Notify student
      await createNotification(
        idea.student_id,
        `FYP Idea ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `${action === 'approve' ? 'Your FYP idea has been approved' : 'Your FYP idea has been rejected'}: ${idea.title}${remarks ? `. Remarks: ${remarks}` : ''}`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedIdea(null);
      setRemarks('');
      loadIdeas();
    } catch (error) {
      console.error('Error updating idea:', error);
      alert('Error updating idea. Please try again.');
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Review FYP Ideas</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Review and approve/reject student FYP ideas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Pending Reviews ({ideas.filter(i => i.supervisor_status === 'pending').length})
          </h2>
          {ideas.filter(i => i.supervisor_status === 'pending').length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pending ideas to review</p>
          ) : (
            <div className="space-y-4">
              {ideas.filter(i => i.supervisor_status === 'pending').map((idea) => (
                <div
                  key={idea.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedIdea?.id === idea.id
                      ? 'border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                      : 'border-gray-200 dark:border-gray-700 hover:shadow-md dark:hover:shadow-gray-900/50 bg-white dark:bg-gray-800'
                  }`}
                  onClick={() => setSelectedIdea(idea)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">{idea.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {idea.student?.name || 'Unknown'}</p>
                      {!idea.supervisor_id && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Unassigned - Will be assigned to you if approved</p>
                      )}
                      <p className="text-sm text-gray-500 dark:text-gray-500 mt-2 line-clamp-2">{idea.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedIdea && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Review Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{selectedIdea.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {selectedIdea.student?.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Description:</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedIdea.description}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Objectives:</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedIdea.objectives}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Technologies:</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedIdea.technologies}</p>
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
                  className="flex-1 bg-green-600 dark:bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700 dark:hover:bg-green-600 transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleApproveReject(selectedIdea.id, 'reject')}
                  className="flex-1 bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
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
