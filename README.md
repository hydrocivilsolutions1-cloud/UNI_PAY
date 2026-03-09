# 🚀 UNI-Pay MW - University Payment Gateway

**Secure, Fast, Malawi-First Payment System**

## ✅ System Status: FULLY OPERATIONAL

### 🔐 Admin Panel: SECURED ✓

The admin panel is now **password-protected** and requires authentication to access.

---

## 🎯 Quick Start

### 1. Start the Server
```bash
node server.js
```

### 2. Open the Application
- Open `index.html` in your browser
- Or navigate to `http://localhost:3000`

### 3. Access Admin Panel
- Click "Admin" link in footer
- **Username:** `admin`
- **Password:** `admin123`

---

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - Complete setup and verification guide
- **[ADMIN_README.md](ADMIN_README.md)** - Admin access documentation
- **[VERIFICATION_COMPLETE.md](VERIFICATION_COMPLETE.md)** - System verification report

---

## 🧪 Testing

### Test Admin Login (Browser)
Open `test-admin-login.html` in your browser for interactive testing

### Test Admin Login (Command Line)
```bash
node test-admin.js
```

---

## 🎨 Features

### User Features
✅ Account creation and login  
✅ Invoice lookup (LUANAR, UNIMA, MUST, MUBAS)  
✅ Multi-provider payments (Airtel, Mpamba, National Bank)  
✅ OTP verification for security  
✅ Digital clearance slip with QR code  
✅ Transaction history  
✅ PDF download and sharing  

### Admin Features (Protected)
✅ **Secure login required**  
✅ View all transactions  
✅ Search and filter  
✅ Pagination  
✅ Real-time refresh  
✅ Transaction details  

### Security Features
✅ Admin authentication  
✅ OTP 2-factor authentication  
✅ Password hashing  
✅ Phone number tokenization  
✅ Session management  
✅ Rate limiting  
✅ Audit logging  
✅ Integrity verification  

---

## 🔒 Security

### Default Admin Credentials
```
Username: admin
Password: admin123
```

⚠️ **IMPORTANT:** Change these credentials in `.env` before production!

### Change Credentials
Edit `.env` file:
```env
ADMIN_USERNAME=your_secure_username
ADMIN_PASSWORD=your_strong_password
```

---

## 📊 Demo Data

### Test Invoices
- **LUANAR:** INV-2026-001, INV-2026-002
- **UNIMA:** INV-UNI-456, INV-UNI-457
- **MUST:** INV-MST-901, INV-MST-902
- **MUBAS:** INV-MUB-101, INV-MUB-102

### Test Phone Format
- +265xxxxxxxxx or 09xxxxxxxx
- Example: +265888123456

---

## 🛠️ Tech Stack

- **Backend:** Node.js + Express
- **Frontend:** Vanilla JavaScript (no frameworks)
- **Storage:** JSON files (localStorage + file system)
- **Security:** SHA-256 hashing, OTP verification
- **UI:** Custom CSS with dark/light themes

---

## 📁 Project Structure

```
payments/
├── index.html              # Main application
├── app.js                  # Frontend logic
├── style.css              # Styles (embedded in HTML)
├── server.js              # Backend API
├── .env                   # Environment variables (credentials)
├── data.json              # Invoice database
├── users.json             # User accounts
├── transactions.json      # Transaction history
├── test-admin-login.html  # Admin login test page
├── test-admin.js          # Automated tests
├── QUICK_START.md         # Setup guide
├── ADMIN_README.md        # Admin documentation
└── VERIFICATION_COMPLETE.md # Verification report
```

---

## ✨ What's New

### Admin Login Integration ✓
- ✅ Password-protected admin panel
- ✅ Secure authentication endpoint
- ✅ Session token management
- ✅ Login modal with validation
- ✅ Persistent sessions
- ✅ Error handling

---

## 🚀 Deployment Checklist

Before going to production:

- [ ] Change admin credentials in `.env`
- [ ] Use strong passwords (12+ characters)
- [ ] Enable HTTPS
- [ ] Set up JWT tokens with expiration
- [ ] Configure environment variables securely
- [ ] Add rate limiting on login
- [ ] Implement password reset
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Add IP whitelisting
- [ ] Review audit logs
- [ ] Configure CORS
- [ ] Add CSP headers

---

## 📞 Support

For issues or questions:
1. Check the documentation files
2. Review browser console for errors
3. Verify server is running
4. Test with `test-admin-login.html`

---

## 🎉 System Ready!

Your UNI-Pay MW system is **fully configured and secured** with:

✅ Admin authentication  
✅ User management  
✅ Payment processing  
✅ Transaction tracking  
✅ Receipt generation  
✅ Admin dashboard  

**Start the server and begin testing!**

```bash
node server.js
```

Then open `index.html` or `test-admin-login.html` in your browser.

---

**Default Admin Login:**
- Username: `admin`
- Password: `admin123`

🔒 **Remember to change these in production!**
