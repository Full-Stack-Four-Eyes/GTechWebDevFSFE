import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getSupervisors, getStudentFYPIdeas, selectSupervisor } from '../../services/fypService';
import { createNotification } from '../../services/notificationService';

function SupervisorSelection() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [ideas, setIdeas] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState('');
  const [selectedSupervisor, setSelectedSupervisor] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userData?.id) {
      loadData();
    }
  }, [userData?.id]);

  async function loadData() {
    try {
      if (!userData?.id) {
        console.warn('User data ID not available');
        setLoading(false);
        return;
      }
      
      console.log('Loading supervisors and ideas for student:', userData.id);
      const [ideasData, supervisorsData] = await Promise.all([
        getStudentFYPIdeas(userData.id),
        getSupervisors()
      ]);
      
      console.log('Loaded ideas:', ideasData);
      console.log('Loaded supervisors:', supervisorsData);
      
      // Show all pending or approved ideas that don't have a supervisor yet
      const availableIdeas = ideasData?.filter(i => 
        (i.status === 'pending' || i.status === 'approved') && 
        !i.supervisor_id
      ) || [];
      
      setIdeas(availableIdeas);
      setSupervisors(supervisorsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      setIdeas([]);
      setSupervisors([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!selectedIdea || !selectedSupervisor) {
      setError('Please select both an idea and a supervisor');
      return;
    }

    setSubmitting(true);

    try {
      await selectSupervisor(selectedIdea, selectedSupervisor);
      
      // Notify supervisor
      await createNotification(
        selectedSupervisor,
        'Supervisor Selection Request',
        `Student ${userData.name} has selected you as their supervisor`,
        'info'
      );

      navigate('/student');
    } catch (err) {
      setError(err.message || 'Failed to select supervisor');
    } finally {
      setSubmitting(false);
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
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Select Supervisor</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Choose a supervisor for your FYP idea</p>
      </div>

      <div className="card">
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        {ideas.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No FYP ideas available for supervisor selection. Ideas that already have a supervisor assigned cannot be changed.
            </p>
            <button
              onClick={() => navigate('/student/fyp-submission')}
              className="btn-primary"
            >
              Submit New FYP Idea
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label">Select FYP Idea *</label>
              <select
                className="input-field"
                value={selectedIdea}
                onChange={(e) => setSelectedIdea(e.target.value)}
                required
              >
                <option value="">Choose an idea</option>
                {ideas.map((idea) => (
                  <option key={idea.id} value={idea.id}>
                    {idea.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Select Supervisor *</label>
              {supervisors.length === 0 ? (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    No approved supervisors available. Supervisors must be approved by an administrator before they can be selected.
                  </p>
                </div>
              ) : (
                <select
                  className="input-field"
                  value={selectedSupervisor}
                  onChange={(e) => setSelectedSupervisor(e.target.value)}
                  required
                >
                  <option value="">Choose a supervisor</option>
                  {supervisors.map((supervisor) => (
                    <option key={supervisor.id} value={supervisor.id}>
                      {supervisor.name} - {supervisor.department || 'No department'}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Selection'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/student')}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default SupervisorSelection;

