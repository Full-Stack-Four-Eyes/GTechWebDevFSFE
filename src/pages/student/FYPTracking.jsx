import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getFYPTracking } from '../../services/fypService';
import { CheckCircle, Clock, XCircle, FileText } from 'lucide-react';

function FYPTracking() {
  const { userData } = useAuth();
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTracking();
  }, []);

  async function loadTracking() {
    try {
      const data = await getFYPTracking(userData.id);
      setTrackingData(data);
    } catch (error) {
      console.error('Error loading tracking:', error);
    } finally {
      setLoading(false);
    }
  }

  const stages = [
    { key: 'idea', label: 'Idea Submission', status: trackingData?.status },
    { key: 'supervisor', label: 'Supervisor Selection', status: trackingData?.supervisor_status },
    { key: 'enrollment', label: 'Enrollment', status: trackingData?.enrollment_status },
    { key: 'proposal', label: 'Proposal Defense', status: trackingData?.proposal?.status },
    { key: 'srs', label: 'SRS Phase', status: trackingData?.srs?.status },
    { key: 'internal', label: 'Internal Evaluation', status: trackingData?.internal_evaluation?.status },
    { key: 'external', label: 'External Evaluation', status: trackingData?.external_evaluation?.status },
  ];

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!trackingData) {
    return (
      <div className="text-center py-12">
        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No FYP tracking data found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">FYP Progress Tracking</h1>
        <p className="text-gray-600 mt-2">Track your Final Year Project progress</p>
      </div>

      <div className="card">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{trackingData.title}</h2>
          <p className="text-gray-600">{trackingData.description}</p>
        </div>

        <div className="space-y-4">
          {stages.map((stage, index) => (
            <div key={stage.key} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
              <div className="flex-shrink-0">
                {getStatusIcon(stage.status)}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{stage.label}</h3>
                <p className="text-sm text-gray-500 capitalize">
                  Status: {stage.status || 'Not started'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FYPTracking;

