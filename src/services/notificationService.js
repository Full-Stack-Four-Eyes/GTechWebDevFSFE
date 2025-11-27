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

// Create notification
export async function createNotification(userId, title, message, type = 'info', link = null) {
  try {
    if (!userId) return null; // Skip if no user ID provided
    
    const docRef = await addDoc(collection(db, 'notifications'), {
      user_id: userId,
      title,
      message,
      type,
      link,
      read: false,
      created_at: serverTimestamp()
    });

    const notificationDoc = await getDoc(docRef);
    return { id: notificationDoc.id, ...notificationDoc.data() };
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

// Get user notifications
export async function getUserNotifications(userId) {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('user_id', '==', userId),
      orderBy('created_at', 'desc'),
      limit(50)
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

// Mark notification as read
export async function markNotificationRead(notificationId) {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      read: true,
      read_at: serverTimestamp()
    });

    const notificationDoc = await getDoc(notificationRef);
    return { id: notificationDoc.id, ...notificationDoc.data() };
  } catch (error) {
    throw error;
  }
}

// Get unread count
export async function getUnreadCount(userId) {
  try {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('user_id', '==', userId),
      where('read', '==', false)
    );
    const snapshot = await getDocs(q);
    
    return snapshot.size;
  } catch (error) {
    throw error;
  }
}
