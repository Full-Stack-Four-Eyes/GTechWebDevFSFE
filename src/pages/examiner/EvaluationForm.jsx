import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { createNotification } from '../../services/notificationService';
import { getUserData } from '../../services/firestoreHelpers';

function EvaluationForm() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [evaluation, setEvaluation] = useState(null);
  const [formData, setFormData] = useState({
    marks: '',
    feedback: '',
    recommendations: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadEvaluation();
  }, []);

  async function loadEvaluation() {
    try {
      if (!id) {
        console.error('Evaluation ID is missing');
        setLoading(false);
        return;
      }

      const evaluationRef = doc(db, 'fyp_evaluations', id);
      const evaluationDoc = await getDoc(evaluationRef);
      
      if (!evaluationDoc.exists()) {
        console.error('Evaluation not found:', id);
        setLoading(false);
        return;
      }

      const data = { id: evaluationDoc.id, ...evaluationDoc.data() };
      
      // Get idea data
      if (data.idea_id) {
        try {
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
        } catch (err) {
          console.error('Error loading idea data:', err);
        }
      }
      
      setEvaluation(data);
      setFormData({
        marks: data.marks?.toString() || '',
        feedback: data.feedback || '',
        recommendations: data.recommendations || ''
      });
    } catch (error) {
      console.error('Error loading evaluation:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const evaluationRef = doc(db, 'fyp_evaluations', id);
      await updateDoc(evaluationRef, {
        marks: parseFloat(formData.marks),
        feedback: formData.feedback,
        recommendations: formData.recommendations,
        status: 'completed',
        evaluated_at: serverTimestamp(),
        examiner_id: userData.id
      });

      // Notify student
      await createNotification(
        evaluation.idea?.student_id,
        'Evaluation Completed',
        `Your ${type} evaluation has been completed`,
        'success'
      );

      navigate('/examiner');
    } catch (error) {
      console.error('Error submitting evaluation:', error);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 dark:border-primary-400"></div>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card">
          <p className="text-gray-600 dark:text-gray-400">Evaluation not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Evaluation Form</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">{type} Evaluation</p>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Project Details</h2>
        <div className="space-y-2">
          <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Title:</span> {evaluation.idea?.title}</p>
          <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Student:</span> {evaluation.idea?.student?.name}</p>
          <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Email:</span> {evaluation.idea?.student?.email}</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">Marks (out of 100) *</label>
            <input
              type="number"
              className="input-field"
              min="0"
              max="100"
              step="0.1"
              value={formData.marks}
              onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="label">Feedback *</label>
            <textarea
              className="input-field"
              rows="6"
              value={formData.feedback}
              onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
              required
              placeholder="Enter your feedback"
            />
          </div>

          <div>
            <label className="label">Recommendations</label>
            <textarea
              className="input-field"
              rows="4"
              value={formData.recommendations}
              onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })}
              placeholder="Enter recommendations for improvement"
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Evaluation'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/examiner')}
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

export default EvaluationForm;
