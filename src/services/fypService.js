import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { uploadFile } from './storageService';

// FYP Idea Submission
export async function submitFYPIdea(studentId, ideaData) {
  try {
    // Check for duplicate ideas
    const ideasRef = collection(db, 'fyp_ideas');
    const q = query(
      ideasRef,
      where('title', '==', ideaData.title),
      where('status', '==', 'pending')
    );
    const existing = await getDocs(q);

    if (!existing.empty) {
      throw new Error('A similar FYP idea already exists');
    }

    const docRef = await addDoc(collection(db, 'fyp_ideas'), {
      student_id: studentId,
      title: ideaData.title,
      description: ideaData.description,
      objectives: ideaData.objectives,
      technologies: ideaData.technologies,
      status: 'pending',
      supervisor_status: 'pending',
      enrollment_status: 'pending',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    });

    const ideaDoc = await getDoc(docRef);
    return { id: ideaDoc.id, ...ideaDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Get FYP ideas for student
export async function getStudentFYPIdeas(studentId) {
  try {
    const ideasRef = collection(db, 'fyp_ideas');
    // Query without orderBy to avoid composite index requirement
    const q = query(
      ideasRef,
      where('student_id', '==', studentId)
    );
    const snapshot = await getDocs(q);
    
    const ideas = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    // Sort by created_at in JavaScript (newest first)
    ideas.sort((a, b) => {
      const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
      const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
      return bTime - aTime;
    });
    
    return ideas;
  } catch (error) {
    console.error('Error getting student FYP ideas:', error);
    // Fallback: try to get all ideas and filter in JavaScript
    try {
      const ideasRef = collection(db, 'fyp_ideas');
      const snapshot = await getDocs(ideasRef);
      const allIdeas = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      const studentIdeas = allIdeas.filter(idea => idea.student_id === studentId);
      studentIdeas.sort((a, b) => {
        const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
        const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
        return bTime - aTime;
      });
      return studentIdeas;
    } catch (fallbackError) {
      console.error('Error in fallback query:', fallbackError);
      throw error;
    }
  }
}

// Supervisor Selection
export async function selectSupervisor(ideaId, supervisorId) {
  try {
    const ideaRef = doc(db, 'fyp_ideas', ideaId);
    await updateDoc(ideaRef, {
      supervisor_id: supervisorId,
      supervisor_status: 'pending',
      updated_at: serverTimestamp()
    });

    const ideaDoc = await getDoc(ideaRef);
    return { id: ideaDoc.id, ...ideaDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Get supervisors
export async function getSupervisors() {
  try {
    const usersRef = collection(db, 'users');
    // Only get approved supervisors
    const q = query(
      usersRef, 
      where('role', '==', 'supervisor'),
      where('approval_status', '==', 'approved')
    );
    const snapshot = await getDocs(q);
    
    const supervisors = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return supervisors;
  } catch (error) {
    console.error('Error getting supervisors:', error);
    // Fallback: get all supervisors and filter in JavaScript
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('role', '==', 'supervisor'));
      const snapshot = await getDocs(q);
      const allSupervisors = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Filter to only approved supervisors
      return allSupervisors.filter(s => s.approval_status === 'approved');
    } catch (fallbackError) {
      console.error('Error in fallback query:', fallbackError);
      throw error;
    }
  }
}

// Upload document (uses Supabase Storage)
export async function uploadDocument(file, path) {
  return await uploadFile(file, path);
}

// Submit Proposal
export async function submitProposal(ideaId, proposalData) {
  try {
    const docRef = await addDoc(collection(db, 'fyp_proposals'), {
      idea_id: ideaId,
      document_url: proposalData.document_url,
      status: 'pending',
      submitted_at: serverTimestamp(),
      created_at: serverTimestamp()
    });

    const proposalDoc = await getDoc(docRef);
    return { id: proposalDoc.id, ...proposalDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Submit SRS
export async function submitSRS(ideaId, srsData) {
  try {
    const docRef = await addDoc(collection(db, 'fyp_srs'), {
      idea_id: ideaId,
      document_url: srsData.document_url,
      status: 'pending',
      submitted_at: serverTimestamp(),
      created_at: serverTimestamp()
    });

    const srsDoc = await getDoc(docRef);
    return { id: srsDoc.id, ...srsDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Get FYP tracking data
export async function getFYPTracking(studentId) {
  try {
    const ideasRef = collection(db, 'fyp_ideas');
    // Query without orderBy to avoid composite index requirement
    const q = query(
      ideasRef,
      where('student_id', '==', studentId)
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return null;

    // Sort by created_at in JavaScript and get the most recent
    const ideas = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    ideas.sort((a, b) => {
      const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
      const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
      return bTime - aTime;
    });
    
    const ideaData = ideas[0];

    // Get supervisor data
    if (ideaData.supervisor_id) {
      const supervisorDoc = await getDoc(doc(db, 'users', ideaData.supervisor_id));
      if (supervisorDoc.exists()) {
        ideaData.supervisor = { id: supervisorDoc.id, ...supervisorDoc.data() };
      }
    }

    // Get proposal - try with orderBy first, fallback if needed
    try {
      const proposalQuery = query(
        collection(db, 'fyp_proposals'),
        where('idea_id', '==', ideaData.id),
        orderBy('submitted_at', 'desc')
      );
      const proposalSnapshot = await getDocs(proposalQuery);
      if (!proposalSnapshot.empty) {
        ideaData.proposal = { id: proposalSnapshot.docs[0].id, ...proposalSnapshot.docs[0].data() };
      }
    } catch (error) {
      // Fallback: get all proposals and filter
      const allProposalsRef = collection(db, 'fyp_proposals');
      const allProposalsSnapshot = await getDocs(allProposalsRef);
      const proposals = allProposalsSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(p => p.idea_id === ideaData.id)
        .sort((a, b) => {
          const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
          const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
          return bTime - aTime;
        });
      if (proposals.length > 0) {
        ideaData.proposal = proposals[0];
      }
    }

    // Get SRS - try with orderBy first, fallback if needed
    try {
      const srsQuery = query(
        collection(db, 'fyp_srs'),
        where('idea_id', '==', ideaData.id),
        orderBy('submitted_at', 'desc')
      );
      const srsSnapshot = await getDocs(srsQuery);
      if (!srsSnapshot.empty) {
        ideaData.srs = { id: srsSnapshot.docs[0].id, ...srsSnapshot.docs[0].data() };
      }
    } catch (error) {
      // Fallback: get all SRS and filter
      const allSrsRef = collection(db, 'fyp_srs');
      const allSrsSnapshot = await getDocs(allSrsRef);
      const srsList = allSrsSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(s => s.idea_id === ideaData.id)
        .sort((a, b) => {
          const aTime = a.submitted_at?.toDate ? a.submitted_at.toDate().getTime() : 0;
          const bTime = b.submitted_at?.toDate ? b.submitted_at.toDate().getTime() : 0;
          return bTime - aTime;
        });
      if (srsList.length > 0) {
        ideaData.srs = srsList[0];
      }
    }

    // Get evaluations
    const evalQuery = query(
      collection(db, 'fyp_evaluations'),
      where('idea_id', '==', ideaData.id)
    );
    const evalSnapshot = await getDocs(evalQuery);
    const evaluations = evalSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    ideaData.internal_evaluation = evaluations.find(e => e.examiner_type === 'internal');
    ideaData.external_evaluation = evaluations.find(e => e.examiner_type === 'external');

    return ideaData;
  } catch (error) {
    throw error;
  }
}
