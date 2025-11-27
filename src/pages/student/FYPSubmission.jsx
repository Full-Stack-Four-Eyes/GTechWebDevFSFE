import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { submitFYPIdea } from '../../services/fypService';
import { createNotification } from '../../services/notificationService';

function FYPSubmission() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    objectives: '',
    technologies: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!userData?.id) {
        throw new Error('User data not available. Please refresh the page.');
      }
      
      const idea = await submitFYPIdea(userData.id, formData);
      
      // Create notification for HOD
      await createNotification(
        null, // Will need to get HOD ID
        'New FYP Idea Submitted',
        `Student ${userData.name} submitted a new FYP idea: ${formData.title}`,
        'info'
      );

      // Navigate to dashboard after successful submission
      navigate('/student', { replace: true });
    } catch (err) {
      console.error('Error submitting FYP idea:', err);
      setError(err.message || 'Failed to submit FYP idea');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Submit FYP Idea</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Submit your Final Year Project idea for approval</p>
      </div>

      <div className="card">
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">Project Title *</label>
            <input
              type="text"
              name="title"
              className="input-field"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter your project title"
            />
          </div>

          <div>
            <label className="label">Description *</label>
            <textarea
              name="description"
              className="input-field"
              rows="5"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Describe your project idea in detail"
            />
          </div>

          <div>
            <label className="label">Objectives *</label>
            <textarea
              name="objectives"
              className="input-field"
              rows="4"
              value={formData.objectives}
              onChange={handleChange}
              required
              placeholder="List the main objectives of your project"
            />
          </div>

          <div>
            <label className="label">Technologies/Tools *</label>
            <input
              type="text"
              name="technologies"
              className="input-field"
              value={formData.technologies}
              onChange={handleChange}
              required
              placeholder="e.g., React, Node.js, MongoDB, etc."
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Idea'}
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
      </div>
    </div>
  );
}

export default FYPSubmission;

