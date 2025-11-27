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
  limit,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Submit Degree Clearance Request
export async function submitClearanceRequest(studentId) {
  try {
    const docRef = await addDoc(collection(db, 'degree_clearance'), {
      student_id: studentId,
      department_status: 'pending',
      academic_status: 'pending',
      student_affairs_status: 'pending',
      accounts_status: 'pending',
      overall_status: 'pending',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    });

    const clearanceDoc = await getDoc(docRef);
    return { id: clearanceDoc.id, ...clearanceDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Get clearance status for student
export async function getClearanceStatus(studentId) {
  try {
    const clearanceRef = collection(db, 'degree_clearance');
    const q = query(
      clearanceRef,
      where('student_id', '==', studentId),
      orderBy('created_at', 'desc'),
      limit(1)
    );
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return null;
    
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  } catch (error) {
    throw error;
  }
}

// Approve/Reject clearance by department
export async function updateClearanceStatus(clearanceId, department, status, remarks = '') {
  try {
    const clearanceRef = doc(db, 'degree_clearance', clearanceId);
    const clearanceDoc = await getDoc(clearanceRef);
    
    if (!clearanceDoc.exists()) {
      throw new Error('Clearance not found');
    }

    const clearance = { id: clearanceDoc.id, ...clearanceDoc.data() };
    const updateData = {
      [`${department}_status`]: status,
      [`${department}_remarks`]: remarks,
      [`${department}_updated_at`]: serverTimestamp(),
      updated_at: serverTimestamp()
    };

    // Check if all departments are approved
    const allApproved = 
      (department === 'department' ? status === 'approved' : clearance.department_status === 'approved') &&
      (department === 'academic' ? status === 'approved' : clearance.academic_status === 'approved') &&
      (department === 'student_affairs' ? status === 'approved' : clearance.student_affairs_status === 'approved') &&
      (department === 'accounts' ? status === 'approved' : clearance.accounts_status === 'approved');

    if (allApproved) {
      updateData.overall_status = 'approved';
      updateData.completed_at = serverTimestamp();
    }

    await updateDoc(clearanceRef, updateData);
    
    const updatedDoc = await getDoc(clearanceRef);
    return { id: updatedDoc.id, ...updatedDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Get pending clearances for department
export async function getPendingClearances(department) {
  try {
    const statusField = `${department}_status`;
    const clearanceRef = collection(db, 'degree_clearance');
    const q = query(
      clearanceRef,
      where(statusField, '==', 'pending'),
      orderBy('created_at', 'asc')
    );
    const snapshot = await getDocs(q);
    
    const clearances = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const data = { id: doc.id, ...doc.data() };
        
        // Get student data
        if (data.student_id) {
          const studentDoc = await getDoc(doc(db, 'users', data.student_id));
          if (studentDoc.exists()) {
            data.student = { id: studentDoc.id, ...studentDoc.data() };
          }
        }
        
        return data;
      })
    );
    
    return clearances;
  } catch (error) {
    throw error;
  }
}
