import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, getDoc, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { createNotification } from '../../services/notificationService';
import { getUserData } from '../../services/firestoreHelpers';

function SRSReview() {
  const { userData } = useAuth();
  const [srsList, setSrsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSRS, setSelectedSRS] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    loadSRS();
  }, []);

  async function loadSRS() {
    try {
      const srsRef = collection(db, 'fyp_srs');
      const q = query(
        srsRef,
        where('status', '==', 'pending'),
        orderBy('submitted_at', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const srsData = await Promise.all(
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

      setSrsList(srsData);
    } catch (error) {
      console.error('Error loading SRS:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(srsId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      
      const srsRef = doc(db, 'fyp_srs', srsId);
      await updateDoc(srsRef, {
        status,
        supervisor_remarks: remarks,
        supervisor_reviewed_at: serverTimestamp(),
        supervisor_id: userData.id
      });

      const srs = srsList.find(s => s.id === srsId);
      await createNotification(
        srs.idea?.student_id,
        `SRS ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your SRS has been ${action === 'approve' ? 'approved' : 'rejected'} by your supervisor`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedSRS(null);
      setRemarks('');
      loadSRS();
    } catch (error) {
      console.error('Error updating SRS:', error);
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
        <h1 className="text-3xl font-bold text-gray-900">Review SRS</h1>
        <p className="text-gray-600 mt-2">Review and approve student SRS documents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending SRS</h2>
          <div className="space-y-4">
            {srsList.map((srs) => (
              <div
                key={srs.id}
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedSRS(srs)}
              >
                <h3 className="font-semibold text-gray-900">{srs.idea?.title}</h3>
                <p className="text-sm text-gray-600 mt-1">Student: {srs.idea?.student?.name}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Submitted: {srs.submitted_at?.toDate?.().toLocaleDateString() || 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {selectedSRS && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">SRS Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">{selectedSRS.idea?.title}</h3>
                <p className="text-sm text-gray-600 mt-1">Student: {selectedSRS.idea?.student?.name}</p>
              </div>

              {selectedSRS.document_url && (
                <div>
                  <a
                    href={selectedSRS.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 underline"
                  >
                    View SRS Document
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

              <div className="flex space-x-4">
                <button
                  onClick={() => handleApproveReject(selectedSRS.id, 'approve')}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleApproveReject(selectedSRS.id, 'reject')}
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

export default SRSReview;
