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
    loadData();
  }, []);

  async function loadData() {
    try {
      const [ideasData, supervisorsData] = await Promise.all([
        getStudentFYPIdeas(userData.id),
        getSupervisors()
      ]);
      setIdeas(ideasData?.filter(i => i.status === 'approved') || []);
      setSupervisors(supervisorsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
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
        <h1 className="text-3xl font-bold text-gray-900">Select Supervisor</h1>
        <p className="text-gray-600 mt-2">Choose a supervisor for your approved FYP idea</p>
      </div>

      <div className="card">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {ideas.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No approved FYP ideas found</p>
            <button
              onClick={() => navigate('/student/fyp-submission')}
              className="btn-primary"
            >
              Submit FYP Idea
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
              <select
                className="input-field"
                value={selectedSupervisor}
                onChange={(e) => setSelectedSupervisor(e.target.value)}
                required
              >
                <option value="">Choose a supervisor</option>
                {supervisors.map((supervisor) => (
                  <option key={supervisor.id} value={supervisor.id}>
                    {supervisor.name} - {supervisor.department}
                  </option>
                ))}
              </select>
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

