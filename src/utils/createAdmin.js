import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

/**
 * Create the initial admin account
 * Run this once to create the first admin user
 */
export async function createAdminAccount() {
  try {
    const email = 'admin@lgu.com';
    const password = 'lgu12345';
    const name = 'System Administrator';

    // Check if admin already exists
    const usersRef = collection(db, 'users');
    const adminQuery = query(
      usersRef,
      where('email', '==', email),
      where('role', '==', 'admin')
    );
    const existingAdmin = await getDocs(adminQuery);

    if (!existingAdmin.empty) {
      console.log('Admin account already exists');
      return { success: false, message: 'Admin account already exists' };
    }

    // Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create admin user in Firestore with approved status
    const adminData = {
      firebase_uid: user.uid,
      email: email,
      name: name,
      role: 'admin',
      student_id: null,
      department: 'Administration',
      approval_status: 'approved', // First admin is auto-approved
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    };

    await setDoc(doc(db, 'users', user.uid), adminData);

    console.log('Admin account created successfully!');
    console.log('Email:', email);
    console.log('Password:', password);
    
    // Sign out after creation
    await auth.signOut();

    return { success: true, message: 'Admin account created successfully' };
  } catch (error) {
    console.error('Error creating admin account:', error);
    throw error;
  }
}


