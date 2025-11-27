import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { createNotification } from '../../services/notificationService';
import { getUserData } from '../../services/firestoreHelpers';
import { ClipboardCheck } from 'lucide-react';

function EnrollmentApproval() {
  const { userData } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    loadEnrollments();
  }, []);

  async function loadEnrollments() {
    try {
      const ideasRef = collection(db, 'fyp_ideas');
      const q = query(
        ideasRef,
        where('supervisor_status', '==', 'approved'),
        orderBy('created_at', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const enrollmentsData = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const data = { id: docSnap.id, ...docSnap.data() };
          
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

      setEnrollments(enrollmentsData);
    } catch (error) {
      console.error('Error loading enrollments:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(ideaId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      
      const ideaRef = doc(db, 'fyp_ideas', ideaId);
      await updateDoc(ideaRef, {
        enrollment_status: status,
        enrollment_remarks: remarks,
        enrollment_updated_at: serverTimestamp(),
        hod_id: userData.id,
        updated_at: serverTimestamp()
      });

      const enrollment = enrollments.find(e => e.id === ideaId);
      await createNotification(
        enrollment.student_id,
        `FYP Enrollment ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your FYP enrollment has been ${action === 'approve' ? 'approved' : 'rejected'} by HOD`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedEnrollment(null);
      setRemarks('');
      loadEnrollments();
    } catch (error) {
      console.error('Error updating enrollment:', error);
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Enrollment Approval</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Approve or reject FYP enrollments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Pending Enrollments</h2>
          <div className="space-y-4">
            {enrollments.filter(e => e.enrollment_status === 'pending').map((enrollment) => (
              <div
                key={enrollment.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  selectedEnrollment?.id === enrollment.id
                    ? 'border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                    : 'border-gray-200 dark:border-gray-700 hover:shadow-md dark:hover:shadow-gray-900/50 bg-white dark:bg-gray-800'
                }`}
                onClick={() => setSelectedEnrollment(enrollment)}
              >
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{enrollment.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {enrollment.student?.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Supervisor: {enrollment.supervisor?.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          {selectedEnrollment ? (
            <>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Enrollment Details</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{selectedEnrollment.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student: {selectedEnrollment.student?.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Supervisor: {selectedEnrollment.supervisor?.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Description:</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedEnrollment.description}</p>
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

                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={() => handleApproveReject(selectedEnrollment.id, 'approve')}
                    className="flex-1 bg-green-600 dark:bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700 dark:hover:bg-green-600 transition-colors font-medium"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproveReject(selectedEnrollment.id, 'reject')}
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
                <ClipboardCheck className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">Select an enrollment to review</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Click on an enrollment from the list to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EnrollmentApproval;
