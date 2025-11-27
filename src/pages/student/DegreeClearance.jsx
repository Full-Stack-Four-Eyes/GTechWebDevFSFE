import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getClearanceStatus, submitClearanceRequest } from '../../services/clearanceService';
import { CheckCircle, Clock, XCircle } from 'lucide-react';

function DegreeClearance() {
  const { userData } = useAuth();
  const [clearance, setClearance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadClearance();
  }, []);

  async function loadClearance() {
    try {
      const data = await getClearanceStatus(userData.id);
      setClearance(data);
    } catch (error) {
      console.error('Error loading clearance:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitRequest() {
    setSubmitting(true);
    try {
      const data = await submitClearanceRequest(userData.id);
      setClearance(data);
    } catch (error) {
      console.error('Error submitting request:', error);
    } finally {
      setSubmitting(false);
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Clock className="h-6 w-6 text-yellow-500" />;
    }
  };

  const departments = [
    { key: 'department', label: 'Department Clearance', status: clearance?.department_status },
    { key: 'academic', label: 'Academic Clearance', status: clearance?.academic_status },
    { key: 'student_affairs', label: 'Student Affairs Clearance', status: clearance?.student_affairs_status },
    { key: 'accounts', label: 'Accounts Clearance', status: clearance?.accounts_status },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Degree Clearance</h1>
        <p className="text-gray-600 mt-2">Track your degree completion clearance status</p>
      </div>

      <div className="card">
        {!clearance ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No clearance request submitted yet</p>
            <button
              onClick={handleSubmitRequest}
              disabled={submitting}
              className="btn-primary disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Clearance Request'}
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Clearance Status</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {departments.map((dept) => (
                  <div key={dept.key} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{dept.label}</h3>
                      {getStatusIcon(dept.status)}
                    </div>
                    <p className="text-sm text-gray-500 capitalize">
                      {dept.status || 'Pending'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {clearance.overall_status === 'approved' && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">Degree Completion Confirmed!</p>
                    <p className="text-sm text-green-700 mt-1">
                      All clearances have been approved. Your degree completion is confirmed.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default DegreeClearance;

