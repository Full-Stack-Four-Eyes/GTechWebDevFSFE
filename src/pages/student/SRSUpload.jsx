import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentFYPIdeas, submitSRS } from '../../services/fypService';
import { uploadFile } from '../../services/storageService';
import { createNotification } from '../../services/notificationService';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

function SRSUpload() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadIdeas();
  }, []);

  async function loadIdeas() {
    try {
      const ideasData = await getStudentFYPIdeas(userData.id);
      
      // Load proposal and SRS data for each idea
      const ideasWithDocs = await Promise.all(ideasData.map(async (idea) => {
        try {
          // Load proposal
          const proposalQuery = query(
            collection(db, 'fyp_proposals'),
            where('idea_id', '==', idea.id)
          );
          const proposalSnapshot = await getDocs(proposalQuery);
          if (!proposalSnapshot.empty) {
            const proposals = proposalSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            proposals.sort((a, b) => {
              const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
              const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
              return bTime - aTime;
            });
            idea.proposal = proposals[0];
          }
          
          // Load SRS
          const srsQuery = query(
            collection(db, 'fyp_srs'),
            where('idea_id', '==', idea.id)
          );
          const srsSnapshot = await getDocs(srsQuery);
          if (!srsSnapshot.empty) {
            const srsList = srsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            srsList.sort((a, b) => {
              const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
              const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
              return bTime - aTime;
            });
            idea.srs = srsList[0];
          }
        } catch (err) {
          console.warn('Error loading documents for idea:', err);
        }
        return idea;
      }));
      
      // Only show ideas that have approved proposals
      const eligibleIdeas = ideasWithDocs.filter(idea => {
        const hasApprovedProposal = idea.proposal?.status === 'approved';
        const srsNotSubmitted = !idea.srs || idea.srs?.status === 'rejected';
        return hasApprovedProposal && srsNotSubmitted;
      });
      setIdeas(eligibleIdeas);
      if (eligibleIdeas.length === 1) {
        setSelectedIdea(eligibleIdeas[0]);
      }
    } catch (error) {
      console.error('Error loading ideas:', error);
      setError('Failed to load FYP ideas');
    }
  }

  async function handleFileChange(e) {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!selectedIdea) {
      setError('Please select an FYP idea');
      return;
    }

    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);

    try {
      // Upload file to Supabase
      const path = `srs/${selectedIdea.id}`;
      const documentUrl = await uploadFile(file, path);

      // Submit SRS
      await submitSRS(selectedIdea.id, {
        document_url: documentUrl
      });

      // Notify supervisor
      if (selectedIdea.supervisor_id) {
        await createNotification(
          selectedIdea.supervisor_id,
          'New SRS Submitted',
          `Student ${userData.name} has submitted an SRS for: ${selectedIdea.title}`,
          'info',
          '/supervisor/srs-review'
        );
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/student/fyp-tracking');
      }, 2000);
    } catch (err) {
      console.error('Error submitting SRS:', err);
      setError(err.message || 'Failed to submit SRS');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Upload SRS</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Upload your Software Requirements Specification (SRS) document</p>
      </div>

      <div className="card">
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm flex items-start space-x-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-lg text-sm flex items-start space-x-2">
            <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>SRS uploaded successfully! Redirecting...</span>
          </div>
        )}

        {ideas.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No eligible FYP ideas found. Your proposal must be approved before you can upload an SRS.
            </p>
            <button
              onClick={() => navigate('/student/fyp-tracking')}
              className="btn-primary"
            >
              View FYP Tracking
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {ideas.length > 1 && (
              <div>
                <label className="label">Select FYP Idea *</label>
                <select
                  className="input-field"
                  value={selectedIdea?.id || ''}
                  onChange={(e) => {
                    const idea = ideas.find(i => i.id === e.target.value);
                    setSelectedIdea(idea);
                  }}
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
            )}

            {selectedIdea && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{selectedIdea.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedIdea.description}</p>
              </div>
            )}

            <div>
              <label className="label">SRS Document *</label>
              <div className="mt-2">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="h-10 w-10 text-gray-400 mb-2" />
                    <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">PDF, DOC, DOCX (MAX. 10MB)</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                </label>
                {file && (
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm text-blue-800 dark:text-blue-300">{file.name}</span>
                      <span className="text-xs text-blue-600 dark:text-blue-400">
                        ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={uploading || !file || !selectedIdea}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading...' : 'Submit SRS'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/student/fyp-tracking')}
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

export default SRSUpload;

