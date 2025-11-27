import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getPendingClearances, updateClearanceStatus } from '../../services/clearanceService';
import { createNotification } from '../../services/notificationService';
import { ClipboardCheck } from 'lucide-react';

function AffairsClearance() {
  const { userData } = useAuth();
  const [clearances, setClearances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClearance, setSelectedClearance] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    loadClearances();
  }, []);

  async function loadClearances() {
    try {
      const data = await getPendingClearances('student_affairs');
      setClearances(data || []);
    } catch (error) {
      console.error('Error loading clearances:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(clearanceId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      await updateClearanceStatus(clearanceId, 'student_affairs', status, remarks);

      const clearance = clearances.find(c => c.id === clearanceId);
      await createNotification(
        clearance.student_id,
        `Student Affairs Clearance ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your student affairs clearance has been ${action === 'approve' ? 'approved' : 'rejected'}`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedClearance(null);
      setRemarks('');
      loadClearances();
    } catch (error) {
      console.error('Error updating clearance:', error);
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Student Affairs Clearance</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Approve hostel/library/lab clearances</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Pending Clearances</h2>
          <div className="space-y-4">
            {clearances.map((clearance) => (
              <div
                key={clearance.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  selectedClearance?.id === clearance.id
                    ? 'border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                    : 'border-gray-200 dark:border-gray-700 hover:shadow-md dark:hover:shadow-gray-900/50 bg-white dark:bg-gray-800'
                }`}
                onClick={() => setSelectedClearance(clearance)}
              >
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{clearance.student?.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student ID: {clearance.student?.student_id}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Email: {clearance.student?.email}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          {selectedClearance ? (
            <>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Clearance Details</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{selectedClearance.student?.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Student ID: {selectedClearance.student?.student_id}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Department: {selectedClearance.student?.department}</p>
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
                    onClick={() => handleApproveReject(selectedClearance.id, 'approve')}
                    className="flex-1 bg-green-600 dark:bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700 dark:hover:bg-green-600 transition-colors font-medium"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproveReject(selectedClearance.id, 'reject')}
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
                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">Select a clearance to review</p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Click on a clearance from the list to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AffairsClearance;

