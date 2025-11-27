import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, getDoc, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { createNotification } from '../../services/notificationService';
import { getUserData } from '../../services/firestoreHelpers';
import { FileText } from 'lucide-react';

function ProposalReview() {
  const { userData } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    loadProposals();
  }, []);

  async function loadProposals() {
    try {
      const proposalsRef = collection(db, 'fyp_proposals');
      const q = query(
        proposalsRef,
        where('status', '==', 'pending'),
        orderBy('submitted_at', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const proposalsData = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = { id: docSnap.id, ...docSnap.data() };
          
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

      setProposals(proposalsData);
    } catch (error) {
      console.error('Error loading proposals:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(proposalId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      
      const proposalRef = doc(db, 'fyp_proposals', proposalId);
      await updateDoc(proposalRef, {
        status,
        supervisor_remarks: remarks,
        supervisor_reviewed_at: serverTimestamp(),
        supervisor_id: userData.id
      });

      const proposal = proposals.find(p => p.id === proposalId);
      await createNotification(
        proposal.idea?.student_id,
        `Proposal ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your proposal has been ${action === 'approve' ? 'approved' : 'rejected'} by your supervisor`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedProposal(null);
      setRemarks('');
      loadProposals();
    } catch (error) {
      console.error('Error updating proposal:', error);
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Review Proposals</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Review and approve student proposals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Pending Proposals</h2>
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <div
                key={proposal.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  selectedProposal?.id === proposal.id
                    ? 'border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                    : 'border-gray-200 dark:border-gray-700 hover:shadow-md dark:hover:shadow-gray-900/50 bg-white dark:bg-gray-800'
                }`}
                onClick={() => setSelectedProposal(proposal)}
              >
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{proposal.idea?.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {proposal.idea?.student?.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                  Submitted: {proposal.submitted_at?.toDate?.().toLocaleDateString() || 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          {selectedProposal ? (
            <>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Proposal Details</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{selectedProposal.idea?.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {selectedProposal.idea?.student?.name}</p>
                </div>

                {selectedProposal.document_url && (
                  <div>
                    <a
                      href={selectedProposal.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 underline"
                    >
                      View Proposal Document
                    </a>
                  </div>
                )}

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

                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={() => handleApproveReject(selectedProposal.id, 'approve')}
                    className="flex-1 bg-green-600 dark:bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700 dark:hover:bg-green-600 transition-colors font-medium"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproveReject(selectedProposal.id, 'reject')}
                    className="flex-1 bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors font-medium"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <div className="text-center">
                <FileText className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">Select a proposal to review</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Click on a proposal from the list to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProposalReview;
