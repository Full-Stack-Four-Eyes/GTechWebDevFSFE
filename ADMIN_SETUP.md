# Admin Account Setup

## Initial Admin Account

The system requires at least one admin account to approve other user registrations. The initial admin account can be created using the provided utility.

## Admin Credentials

- **Email**: `admin@lgu.com`
- **Password**: `lgu12345`

## How to Create Admin Account

### Option 1: Using the Web Interface (Recommended)

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to: `http://localhost:3000/create-admin`

3. Click "Create Admin Account" button

4. The admin account will be created with:
   - Email: admin@lgu.com
   - Password: lgu12345
   - Status: Approved (auto-approved as first admin)

5. You can now log in with these credentials

### Option 2: Using the Login Page

1. Go to the login page: `http://localhost:3000/login`

2. Click on "Create Admin" link at the bottom

3. Follow the same steps as Option 1

## Important Notes

- The admin account is **automatically approved** if it's the first admin
- Subsequent admin registrations will require approval from existing admins
- The create admin page will show a message if an admin already exists
- You can only create this specific admin account once

## After Creating Admin

1. Log in with the admin credentials
2. You'll have access to:
   - Admin Dashboard
   - User Approvals (to approve other non-student accounts)
   - User Management
   - Workflow Configuration

## Security Recommendations

1. **Change the password** after first login (if password change feature is implemented)
2. Create additional admin accounts for backup
3. Keep admin credentials secure
4. Regularly review user approvals

## Troubleshooting

### "Admin account already exists"
- The admin account has already been created
- Try logging in with the credentials
- If you forgot the password, you'll need to reset it through Firebase Console

### "Failed to create admin account"
- Check Firebase Authentication is enabled
- Verify Firestore is enabled
- Check browser console for detailed error messages
- Ensure you're not already logged in as another user

## First Admin Auto-Approval

The system automatically approves the first admin account if:
- No other approved admin accounts exist
- The role is set to 'admin' during registration

This ensures the system always has at least one admin to approve other users.


