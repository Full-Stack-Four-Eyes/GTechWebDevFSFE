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
    const q = query(
      ideasRef,
      where('student_id', '==', studentId),
      orderBy('created_at', 'desc')
    );
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    throw error;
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
    const q = query(usersRef, where('role', '==', 'supervisor'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    throw error;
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
    const q = query(
      ideasRef,
      where('student_id', '==', studentId),
      orderBy('created_at', 'desc')
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return null;

    const idea = snapshot.docs[0];
    const ideaData = { id: idea.id, ...idea.data() };

    // Get supervisor data
    if (ideaData.supervisor_id) {
      const supervisorDoc = await getDoc(doc(db, 'users', ideaData.supervisor_id));
      if (supervisorDoc.exists()) {
        ideaData.supervisor = { id: supervisorDoc.id, ...supervisorDoc.data() };
      }
    }

    // Get proposal
    const proposalQuery = query(
      collection(db, 'fyp_proposals'),
      where('idea_id', '==', idea.id),
      orderBy('submitted_at', 'desc')
    );
    const proposalSnapshot = await getDocs(proposalQuery);
    if (!proposalSnapshot.empty) {
      ideaData.proposal = { id: proposalSnapshot.docs[0].id, ...proposalSnapshot.docs[0].data() };
    }

    // Get SRS
    const srsQuery = query(
      collection(db, 'fyp_srs'),
      where('idea_id', '==', idea.id),
      orderBy('submitted_at', 'desc')
    );
    const srsSnapshot = await getDocs(srsQuery);
    if (!srsSnapshot.empty) {
      ideaData.srs = { id: srsSnapshot.docs[0].id, ...srsSnapshot.docs[0].data() };
    }

    // Get evaluations
    const evalQuery = query(
      collection(db, 'fyp_evaluations'),
      where('idea_id', '==', idea.id)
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
