# UNI-Pay MW - Admin Access

## Admin Login Credentials

The admin panel is now protected with login credentials. Use the following default credentials to access the admin dashboard:

**Username:** `admin`  
**Password:** `admin123`

## How to Access Admin Panel

1. Start the backend server:
   ```bash
   node server.js
   ```

2. Open the application in your browser (http://localhost:3000 or open index.html)

3. Click on the "Admin" link in the footer

4. Enter the admin credentials in the login modal

5. Once authenticated, you'll have access to the admin dashboard with all transactions

## Security Notes

⚠️ **IMPORTANT FOR PRODUCTION:**

1. **Change Default Credentials**: The default credentials (`admin`/`admin123`) are for development only. Change them immediately in production.

2. **Environment Variables**: Admin credentials are stored in the `.env` file. Never commit this file to version control.

3. **Update .env file**: Edit the `.env` file to set your own secure credentials:
   ```
   ADMIN_USERNAME=your_secure_username
   ADMIN_PASSWORD=your_secure_password
   ```

4. **Use Strong Passwords**: In production, use strong passwords with:
   - At least 12 characters
   - Mix of uppercase, lowercase, numbers, and special characters
   - No dictionary words

5. **Session Management**: The current implementation uses a simple token. For production, implement:
   - JWT tokens with expiration
   - Secure session storage
   - Token refresh mechanism
   - Rate limiting on login attempts

6. **HTTPS**: Always use HTTPS in production to encrypt credentials in transit

## Features

- ✅ Admin login required to access dashboard
- ✅ Session token stored securely
- ✅ Login modal with validation
- ✅ Error handling for invalid credentials
- ✅ Automatic redirect to login if not authenticated

## Troubleshooting

**Can't access admin panel?**
- Make sure the backend server is running (`node server.js`)
- Check that the `.env` file exists with correct credentials
- Clear browser localStorage if you're having token issues
- Check browser console for any error messages
