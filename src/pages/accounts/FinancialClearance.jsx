import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getPendingClearances, updateClearanceStatus } from '../../services/clearanceService';
import { createNotification } from '../../services/notificationService';

function FinancialClearance() {
  const { userData } = useAuth();
  const [clearances, setClearances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClearance, setSelectedClearance] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [dues, setDues] = useState('');

  useEffect(() => {
    loadClearances();
  }, []);

  async function loadClearances() {
    try {
      const data = await getPendingClearances('accounts');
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
      await updateClearanceStatus(clearanceId, 'accounts', status, remarks);

      const clearance = clearances.find(c => c.id === clearanceId);
      await createNotification(
        clearance.student_id,
        `Financial Clearance ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your financial clearance has been ${action === 'approve' ? 'approved' : 'rejected'}`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedClearance(null);
      setRemarks('');
      setDues('');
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
        <h1 className="text-3xl font-bold text-gray-900">Financial Clearance</h1>
        <p className="text-gray-600 mt-2">Check dues and approve financial clearances</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Clearances</h2>
          <div className="space-y-4">
            {clearances.map((clearance) => (
              <div
                key={clearance.id}
                className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedClearance(clearance)}
              >
                <h3 className="font-semibold text-gray-900">{clearance.student?.name}</h3>
                <p className="text-sm text-gray-600 mt-1">Student ID: {clearance.student?.student_id}</p>
                <p className="text-sm text-gray-600">Email: {clearance.student?.email}</p>
              </div>
            ))}
          </div>
        </div>

        {selectedClearance && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Clearance Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">{selectedClearance.student?.name}</h3>
                <p className="text-sm text-gray-600 mt-1">Student ID: {selectedClearance.student?.student_id}</p>
                <p className="text-sm text-gray-600">Department: {selectedClearance.student?.department}</p>
              </div>

              <div>
                <label className="label">Outstanding Dues (PKR)</label>
                <input
                  type="number"
                  className="input-field"
                  value={dues}
                  onChange={(e) => setDues(e.target.value)}
                  placeholder="Enter outstanding dues amount"
                />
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
                  onClick={() => handleApproveReject(selectedClearance.id, 'approve')}
                  disabled={parseFloat(dues) > 0}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleApproveReject(selectedClearance.id, 'reject')}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
              {parseFloat(dues) > 0 && (
                <p className="text-sm text-red-600">Cannot approve with outstanding dues</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default FinancialClearance;

