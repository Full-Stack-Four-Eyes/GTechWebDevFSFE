import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { createNotification } from '../../services/notificationService';
import { CheckCircle, XCircle, Clock, UserCheck } from 'lucide-react';

function UserApprovals() {
  const { userData } = useAuth();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    loadPendingUsers();
  }, []);

  async function loadPendingUsers() {
    try {
      const usersRef = collection(db, 'users');
      const q = query(
        usersRef,
        where('approval_status', '==', 'pending')
      );
      const snapshot = await getDocs(q);
      
      const users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by created_at in JavaScript (newest first)
      users.sort((a, b) => {
        const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
        const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
        return bTime - aTime;
      });
      
      setPendingUsers(users);
    } catch (error) {
      console.error('Error loading pending users:', error);
      // If the query fails, try loading all users and filtering in JavaScript
      try {
        const usersRef = collection(db, 'users');
        const snapshot = await getDocs(usersRef);
        const allUsers = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        const pending = allUsers.filter(user => user.approval_status === 'pending');
        pending.sort((a, b) => {
          const aTime = a.created_at?.toDate ? a.created_at.toDate().getTime() : 0;
          const bTime = b.created_at?.toDate ? b.created_at.toDate().getTime() : 0;
          return bTime - aTime;
        });
        setPendingUsers(pending);
      } catch (fallbackError) {
        console.error('Error in fallback query:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleApproveReject(userId, action) {
    try {
      const status = action === 'approve' ? 'approved' : 'rejected';
      
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        approval_status: status,
        approval_remarks: remarks,
        approved_by: userData.id,
        approved_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });

      const user = pendingUsers.find(u => u.id === userId);
      
      // Notify the user about approval/rejection
      await createNotification(
        userId,
        `Account ${action === 'approve' ? 'Approved' : 'Rejected'}`,
        `Your account has been ${action === 'approve' ? 'approved' : 'rejected'} by an administrator. ${remarks ? `Remarks: ${remarks}` : ''}${action === 'approve' ? ' You can now log in to the system.' : ''}`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedUser(null);
      setRemarks('');
      loadPendingUsers();
      
      // Show success message
      alert(`User ${action === 'approve' ? 'approved' : 'rejected'} successfully. ${action === 'approve' ? 'The user will need to log out and log back in to access the system.' : ''}`);
    } catch (error) {
      console.error('Error updating user approval:', error);
      alert('Error updating user approval. Please try again.');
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
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">User Approvals</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Approve or reject user registration requests</p>
      </div>

      {pendingUsers.length === 0 ? (
        <div className="card">
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">No pending approval requests</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Pending Approvals ({pendingUsers.length})</h2>
            <div className="space-y-4">
              {pendingUsers.map((user) => (
                <div
                  key={user.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedUser?.id === user.id
                      ? 'border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                      : 'border-gray-200 dark:border-gray-700 hover:shadow-md dark:hover:shadow-gray-900/50 bg-white dark:bg-gray-800'
                  }`}
                  onClick={() => setSelectedUser(user)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">{user.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Email: {user.email}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Role: <span className="capitalize">{user.role?.replace('_', ' ')}</span></p>
                      {user.department && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">Department: {user.department}</p>
                      )}
                    </div>
                    <Clock className="h-5 w-5 text-yellow-500 dark:text-yellow-400 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            {selectedUser ? (
              <>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">User Details</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{selectedUser.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Email: {selectedUser.email}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Role: <span className="capitalize">{selectedUser.role?.replace('_', ' ')}</span></p>
                    {selectedUser.department && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">Department: {selectedUser.department}</p>
                    )}
                    {selectedUser.student_id && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">Student ID: {selectedUser.student_id}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Remarks (Optional)</label>
                    <textarea
                      className="input-field"
                      rows="3"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Enter remarks for approval/rejection"
                    />
                  </div>

                  <div className="flex space-x-4 pt-4">
                    <button
                      onClick={() => handleApproveReject(selectedUser.id, 'approve')}
                      className="flex-1 bg-green-600 dark:bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-700 dark:hover:bg-green-600 flex items-center justify-center space-x-2 transition-colors font-medium"
                    >
                      <CheckCircle className="h-5 w-5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleApproveReject(selectedUser.id, 'reject')}
                      className="flex-1 bg-red-600 dark:bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-700 dark:hover:bg-red-600 flex items-center justify-center space-x-2 transition-colors font-medium"
                    >
                      <XCircle className="h-5 w-5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[400px]">
                <div className="text-center">
                  <UserCheck className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">Select a user to review</p>
                  <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Click on a user from the list to view details and approve/reject</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserApprovals;


