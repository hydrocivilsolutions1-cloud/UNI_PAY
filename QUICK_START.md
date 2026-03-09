# 🚀 UNI-Pay MW - Quick Start & Verification Guide

## ✅ System Status Check

### Step 1: Start the Backend Server
```bash
node server.js
```

**Expected Output:**
```
📦 Database loaded from data.json
👥 Users database loaded from users.json
🧾 Transactions database loaded from transactions.json
🚀 UNI-Pay Backend running on http://localhost:3000
```

### Step 2: Open the Application
- Open `index.html` in your browser
- Or navigate to `http://localhost:3000` (if serving static files)

### Step 3: Verify Admin Login

#### 🔐 Admin Credentials:
- **Username:** `admin`
- **Password:** `admin123`

#### Test Steps:
1. ✅ Click "Admin" link in the footer
2. ✅ Login modal should appear
3. ✅ Enter credentials: `admin` / `admin123`
4. ✅ Click "Login" button
5. ✅ Should see "Admin login successful!" toast
6. ✅ Admin dashboard should load with transactions table

#### Expected Behavior:
- ✅ Invalid credentials show error message
- ✅ Empty fields show validation error
- ✅ Successful login stores token in localStorage
- ✅ Token persists across page refreshes
- ✅ Admin dashboard shows all transactions

---

## 🎯 Complete System Test

### Test 1: User Registration & Login
1. Click "Create Account"
2. Enter: Name, Phone (+265xxxxxxxxx), Password
3. Should see success message
4. Should auto-login to dashboard

### Test 2: Invoice Lookup
1. Select University: LUANAR
2. Enter Invoice: `INV-2026-001`
3. Click "Fetch Balance"
4. Should load payment screen with student details

### Test 3: Payment Flow
1. Select payment provider (Airtel/Mpamba/National Bank)
2. Enter phone number
3. Click "Pay & Verify via OTP"
4. Review payment details modal
5. Click "Send OTP & Continue"
6. Enter 6-digit OTP (shown in console for demo)
7. Payment should process
8. Clearance slip should appear with QR code

### Test 4: Admin Dashboard
1. Click "Admin" in footer
2. Login with admin credentials
3. View all transactions
4. Test search functionality
5. Test pagination (if multiple transactions)
6. Click "Refresh" to reload data

---

## 🔧 Troubleshooting

### Backend Not Starting?
```bash
# Install dependencies
npm install

# Check if port 3000 is available
netstat -ano | findstr :3000

# Try different port (edit server.js PORT variable)
```

### Admin Login Not Working?
```bash
# Check .env file exists
dir .env

# Verify credentials in .env
type .env

# Clear browser localStorage
# Open browser console and run:
localStorage.clear()
```

### Can't See Transactions?
- Make at least one test payment first
- Check browser console for errors
- Verify backend is running
- Check network tab for API calls

---

## 🎨 System Features Verified

✅ **Security:**
- Admin login with credentials
- OTP verification for payments
- Session management
- Token-based authentication
- Phone number masking
- Password hashing

✅ **User Experience:**
- Responsive design
- Dark/Light theme toggle
- Real-time validation
- Loading states
- Error handling
- Toast notifications

✅ **Payment System:**
- Multi-provider support
- Fee calculation
- Idempotent transactions
- Receipt generation
- QR code verification
- Transaction history

✅ **Admin Panel:**
- Protected access
- Transaction listing
- Search functionality
- Pagination
- Real-time refresh
- Export capabilities

---

## 📊 Demo Data

### Test Invoices:
- **LUANAR:** INV-2026-001, INV-2026-002
- **UNIMA:** INV-UNI-456, INV-UNI-457
- **MUST:** INV-MST-901, INV-MST-902
- **MUBAS:** INV-MUB-101, INV-MUB-102

### Test Phone Numbers:
- Format: +265xxxxxxxxx or 09xxxxxxxx
- Example: +265888123456 or 0888123456

---

## 🔒 Security Reminders

⚠️ **BEFORE PRODUCTION:**
1. Change admin credentials in `.env`
2. Use strong passwords (12+ characters)
3. Enable HTTPS
4. Implement rate limiting
5. Add JWT token expiration
6. Set up proper session management
7. Add audit logging
8. Configure CORS properly
9. Add input sanitization
10. Enable CSP headers

---

## ✨ System is Ready!

Your UNI-Pay MW system is fully configured with:
- ✅ Secure admin panel with login
- ✅ User authentication
- ✅ Payment processing
- ✅ Transaction tracking
- ✅ Receipt generation
- ✅ Admin dashboard

**Default Admin Access:**
- Username: `admin`
- Password: `admin123`

**Change these credentials in `.env` before deploying to production!**
