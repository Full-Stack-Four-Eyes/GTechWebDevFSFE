import { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { createNotification } from '../services/notificationService';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user role and data from Firestore
  async function fetchUserData(uid) {
    try {
      const userDocRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const data = { id: userDoc.id, ...userDoc.data() };
        
        // Check if user is approved
        if (data.approval_status !== 'approved') {
          // User not approved, sign them out
          await firebaseSignOut(auth);
          setCurrentUser(null);
          setUserRole(null);
          setUserData(null);
          return false;
        }
        
        setUserRole(data.role);
        setUserData(data);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return false;
    }
  }

  // Sign up
  async function signup(email, password, userInfo) {
    try {
      // Create Firebase user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Students are auto-approved, others need admin approval
      // First admin is also auto-approved if no admins exist
      const isStudent = userInfo.role === 'student';
      let approvalStatus = isStudent ? 'approved' : 'pending';
      
      // Auto-approve first admin if no admins exist
      if (userInfo.role === 'admin' && !isStudent) {
        const usersRef = collection(db, 'users');
        const adminsQuery = query(
          usersRef,
          where('role', '==', 'admin'),
          where('approval_status', '==', 'approved')
        );
        const existingAdmins = await getDocs(adminsQuery);
        
        if (existingAdmins.empty) {
          approvalStatus = 'approved'; // First admin is auto-approved
        }
      }

      // Create user record in Firestore
      const userData = {
        firebase_uid: user.uid,
        email: email,
        name: userInfo.name,
        role: userInfo.role,
        student_id: userInfo.student_id || null,
        department: userInfo.department || null,
        approval_status: approvalStatus,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      };

      await setDoc(doc(db, 'users', user.uid), userData);

      // If not a student and not auto-approved, notify admins
      if (!isStudent && approvalStatus === 'pending') {
        await notifyAdminsForApproval(user.uid, userInfo.name, userInfo.role);
      }

      // Only set user data if approved (students)
      if (isStudent) {
        setUserRole(userData.role);
        setUserData({ id: user.uid, ...userData });
      } else {
        // Sign out non-approved users
        await firebaseSignOut(auth);
        setUserRole(null);
        setUserData(null);
      }
      
      return { user, approvalStatus };
    } catch (error) {
      throw error;
    }
  }

  // Notify all admins about pending approval
  async function notifyAdminsForApproval(userId, userName, userRole) {
    try {
      const usersRef = collection(db, 'users');
      const adminsQuery = query(usersRef, where('role', '==', 'admin'), where('approval_status', '==', 'approved'));
      const adminsSnapshot = await getDocs(adminsQuery);
      
      // Notify all approved admins
      const notificationPromises = adminsSnapshot.docs.map(adminDoc => 
        createNotification(
          adminDoc.id,
          'New User Registration Request',
          `${userName} (${userRole.replace('_', ' ')}) has requested account approval`,
          'info',
          `/admin/user-approvals`
        )
      );
      
      if (notificationPromises.length > 0) {
        await Promise.all(notificationPromises);
      }
    } catch (error) {
      console.error('Error notifying admins:', error);
    }
  }

  // Sign in
  async function login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const isApproved = await fetchUserData(userCredential.user.uid);
      
      if (!isApproved) {
        throw new Error('Your account is pending admin approval. Please wait for approval before logging in.');
      }
      
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  }

  // Sign out
  async function signOut() {
    try {
      await firebaseSignOut(auth);
      setCurrentUser(null);
      setUserRole(null);
      setUserData(null);
    } catch (error) {
      throw error;
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const isApproved = await fetchUserData(user.uid);
        if (!isApproved && user) {
          // User not approved, will be signed out by fetchUserData
          return;
        }
      } else {
        setUserRole(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    userData,
    signup,
    login,
    signOut,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

