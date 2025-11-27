import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getFYPTracking } from '../../services/fypService';
import { CheckCircle, Clock, XCircle, FileText, Upload, ArrowRight } from 'lucide-react';

function FYPTracking() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTracking();
  }, [userData?.id]);

  async function loadTracking() {
    try {
      if (!userData?.id) {
        setLoading(false);
        return;
      }
      console.log('Loading tracking data for student:', userData.id);
      const data = await getFYPTracking(userData.id);
      console.log('Tracking data loaded:', data);
      setTrackingData(data);
    } catch (error) {
      console.error('Error loading tracking:', error);
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  }

  const getNextAction = (stageKey) => {
    if (!trackingData) return null;
    
    switch (stageKey) {
      case 'proposal':
        // Can upload if enrollment is approved and proposal not submitted or rejected
        if (trackingData.enrollment_status === 'approved') {
          if (!trackingData.proposal || trackingData.proposal?.status === 'rejected') {
            return { label: 'Upload Proposal', path: '/student/proposal-upload', enabled: true };
          } else if (trackingData.proposal?.status === 'pending') {
            return { label: 'Proposal Under Review', path: null, enabled: false };
          }
        } else if (trackingData.supervisor_status === 'approved' && trackingData.enrollment_status === 'pending') {
          return { label: 'Waiting for Enrollment Approval', path: null, enabled: false };
        }
        break;
      case 'srs':
        // Can upload if proposal is approved and SRS not submitted or rejected
        if (trackingData.proposal?.status === 'approved') {
          if (!trackingData.srs || trackingData.srs?.status === 'rejected') {
            return { label: 'Upload SRS', path: '/student/srs-upload', enabled: true };
          } else if (trackingData.srs?.status === 'pending') {
            return { label: 'SRS Under Review', path: null, enabled: false };
          }
        } else if (trackingData.proposal?.status === 'pending') {
          return { label: 'Waiting for Proposal Approval', path: null, enabled: false };
        }
        break;
      case 'external':
        // Can upload final document if SRS is approved
        if (trackingData.srs?.status === 'approved') {
          return { label: 'Upload Final Document', path: '/student/final-document-upload', enabled: true };
        } else if (trackingData.srs?.status === 'pending') {
          return { label: 'Waiting for SRS Approval', path: null, enabled: false };
        }
        break;
      default:
        return null;
    }
    return null;
  };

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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">FYP Progress Tracking</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Track your Final Year Project progress</p>
      </div>

      <div className="card">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{trackingData.title}</h2>
          <p className="text-gray-600 dark:text-gray-400">{trackingData.description}</p>
        </div>

        <div className="space-y-4">
          {stages.map((stage, index) => {
            const nextAction = getNextAction(stage.key);
            return (
              <div 
                key={stage.key} 
                className={`flex items-center justify-between p-4 border rounded-lg transition-all ${
                  stage.status === 'approved' 
                    ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10'
                    : stage.status === 'rejected'
                    ? 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center space-x-4 flex-1">
                  <div className="flex-shrink-0">
                    {getStatusIcon(stage.status)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-gray-100">{stage.label}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                      Status: {stage.status || 'Not started'}
                    </p>
                  </div>
                </div>
                {nextAction && (
                  nextAction.enabled ? (
                    <button
                      onClick={() => navigate(nextAction.path)}
                      className="flex items-center space-x-2 px-4 py-2 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors text-sm font-medium"
                    >
                      <Upload className="h-4 w-4" />
                      <span>{nextAction.label}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <div className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg text-sm font-medium">
                      <Clock className="h-4 w-4" />
                      <span>{nextAction.label}</span>
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default FYPTracking;

