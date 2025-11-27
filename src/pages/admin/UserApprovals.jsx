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
        where('approval_status', '==', 'pending'),
        orderBy('created_at', 'desc')
      );
      const snapshot = await getDocs(q);
      
      setPendingUsers(snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));
    } catch (error) {
      console.error('Error loading pending users:', error);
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
        `Your account has been ${action === 'approve' ? 'approved' : 'rejected'} by an administrator. ${remarks ? `Remarks: ${remarks}` : ''}`,
        action === 'approve' ? 'success' : 'error'
      );

      setSelectedUser(null);
      setRemarks('');
      loadPendingUsers();
    } catch (error) {
      console.error('Error updating user approval:', error);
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
        <h1 className="text-3xl font-bold text-gray-900">User Approvals</h1>
        <p className="text-gray-600 mt-2">Approve or reject user registration requests</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Approvals</h2>
          {pendingUsers.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No pending approval requests</p>
          ) : (
            <div className="space-y-4">
              {pendingUsers.map((user) => (
                <div
                  key={user.id}
                  className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedUser(user)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">Email: {user.email}</p>
                      <p className="text-sm text-gray-600">Role: <span className="capitalize">{user.role?.replace('_', ' ')}</span></p>
                      {user.department && (
                        <p className="text-sm text-gray-600">Department: {user.department}</p>
                      )}
                    </div>
                    <Clock className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedUser && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">User Details</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">{selectedUser.name}</h3>
                <p className="text-sm text-gray-600 mt-1">Email: {selectedUser.email}</p>
                <p className="text-sm text-gray-600">Role: <span className="capitalize">{selectedUser.role?.replace('_', ' ')}</span></p>
                {selectedUser.department && (
                  <p className="text-sm text-gray-600">Department: {selectedUser.department}</p>
                )}
                {selectedUser.student_id && (
                  <p className="text-sm text-gray-600">Student ID: {selectedUser.student_id}</p>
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

              <div className="flex space-x-4">
                <button
                  onClick={() => handleApproveReject(selectedUser.id, 'approve')}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => handleApproveReject(selectedUser.id, 'reject')}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center justify-center space-x-2"
                >
                  <XCircle className="h-5 w-5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserApprovals;


