# User Approval System

## Overview

The LGU GradFlow system now includes an approval mechanism for non-student accounts. When someone registers with a role other than "student", their account requires admin approval before they can log in.

## How It Works

### Registration Flow

1. **Student Registration**:
   - Students are automatically approved upon registration
   - They can log in immediately after creating an account
   - No admin approval required

2. **Non-Student Registration** (Supervisor, HOD, Dean, Examiner, etc.):
   - Account is created with `approval_status: 'pending'`
   - User is automatically signed out after registration
   - All admins receive a notification about the pending approval
   - User cannot log in until approved

### Login Flow

1. User attempts to log in
2. System checks `approval_status` in Firestore
3. If status is not `'approved'`:
   - Login is rejected
   - Error message: "Your account is pending admin approval..."
   - User is signed out if already authenticated

### Admin Approval Flow

1. Admin receives notification when new user registers
2. Admin navigates to "User Approvals" page
3. Admin can:
   - View all pending approval requests
   - See user details (name, email, role, department)
   - Approve or reject the account
   - Add optional remarks
4. When approved/rejected:
   - User's `approval_status` is updated
   - User receives a notification
   - Approved users can now log in

## Database Schema

### Users Collection

```javascript
{
  firebase_uid: string,
  email: string,
  name: string,
  role: string,
  student_id: string | null,
  department: string | null,
  approval_status: 'approved' | 'pending' | 'rejected',
  approval_remarks: string | null,
  approved_by: string | null,  // Admin user ID
  approved_at: Timestamp | null,
  created_at: Timestamp,
  updated_at: Timestamp
}
```

## Files Modified

### 1. `src/contexts/AuthContext.jsx`
- Added `approval_status` field to user data
- Students auto-approved, others set to 'pending'
- Login checks approval status
- Signup notifies admins for non-student accounts
- Auto-signs out non-approved users

### 2. `src/pages/Register.jsx`
- Shows message for pending approval after registration
- Redirects to login for non-students

### 3. `src/pages/Login.jsx`
- Enhanced error message for pending approvals
- Clear feedback when account is not approved

### 4. `src/pages/admin/UserApprovals.jsx` (NEW)
- Admin interface to approve/reject users
- Lists all pending approval requests
- Shows user details
- Allows adding remarks

### 5. `src/pages/admin/AdminDashboard.jsx`
- Added "Pending Approvals" stat card
- Added "User Approvals" quick action button
- Shows count of pending approvals

### 6. `src/pages/admin/UserManagement.jsx`
- Added "Status" column showing approval status
- Color-coded status badges

### 7. `src/components/ProtectedRoute.jsx`
- Additional check for approval status
- Prevents non-approved users from accessing protected routes

### 8. `src/components/Layout.jsx`
- Added "User Approvals" navigation item for admins

### 9. `src/App.jsx`
- Added route for `/admin/user-approvals`

## User Experience

### For Non-Student Users

1. **Registration**:
   ```
   "Account created successfully!
   
   Your account is pending admin approval. 
   You will receive a notification once an administrator 
   approves your account. You will not be able to login 
   until your account is approved."
   ```

2. **Login Attempt (Before Approval)**:
   ```
   "Your account is pending admin approval. 
   Please wait for an administrator to approve 
   your account before logging in."
   ```

3. **After Approval**:
   - User receives notification
   - Can now log in successfully
   - Full access to role-specific features

### For Admins

1. **Notification**: 
   - "New User Registration Request"
   - "John Doe (supervisor) has requested account approval"
   - Link to approval page

2. **Approval Page**:
   - List of pending users
   - User details panel
   - Approve/Reject buttons
   - Optional remarks field

## Security Features

1. **Automatic Sign-Out**: Non-approved users are automatically signed out
2. **Route Protection**: Protected routes check approval status
3. **Login Blocking**: Login fails if account not approved
4. **Admin Notifications**: All admins notified of new registrations

## Firestore Indexes Required

Create a composite index for efficient queries:

```
Collection: users
Fields: approval_status (Ascending), created_at (Descending)
```

## Testing

1. **Test Student Registration**:
   - Register as student
   - Should be able to log in immediately

2. **Test Non-Student Registration**:
   - Register as supervisor/HOD/etc.
   - Should see pending message
   - Should not be able to log in

3. **Test Admin Approval**:
   - Log in as admin
   - Go to User Approvals
   - Approve a pending user
   - User should receive notification
   - User should now be able to log in

4. **Test Rejection**:
   - Reject a user
   - User should receive notification
   - User should still not be able to log in

## Notes

- First admin account should be created manually or through a special registration process
- Existing users without `approval_status` will need to be updated manually
- The system assumes at least one admin exists to approve new users
- Notifications are sent to all approved admins


