const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Environment variables
const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER, ADMIN_API_KEY } = process.env;

// Admin credentials (in production, store these in environment variables)
const ADMIN_CREDENTIALS = {
  username: process.env.ADMIN_USERNAME || 'admin',
  password: process.env.ADMIN_PASSWORD || 'admin123'
};
let twilioClient;
if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER) {
  twilioClient = require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  console.log('📞 Twilio Client Initialized.');
} else {
  console.log('ℹ️ Twilio credentials not found. SMS will be simulated via API response.');
}

// In-memory store for OTPs. In production, use Redis or a database.
const otpStore = {}; // { "phoneNumber": { code: "123456", expires: 1234567890 } }

// Middleware
app.use(cors()); // Allow requests from your HTML file
app.use(express.json());

// Load Database (data.json)
const DATA_FILE = path.join(__dirname, 'data.json');
const USERS_FILE = path.join(__dirname, 'users.json');
const TRANSACTIONS_FILE = path.join(__dirname, 'transactions.json');
let db = {};
let usersDb = {};
let transactionsDb = [];

function loadData() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    db = JSON.parse(data);
    console.log('✅ Database loaded from data.json');

    if (fs.existsSync(USERS_FILE)) {
      const usersData = fs.readFileSync(USERS_FILE, 'utf8');
      usersDb = JSON.parse(usersData);
      console.log('✅ Users database loaded from users.json');
    } else {
      fs.writeFileSync(USERS_FILE, JSON.stringify({}));
      console.log('✨ Created new users.json file.');
    }

    if (fs.existsSync(TRANSACTIONS_FILE)) {
      const transactionsData = fs.readFileSync(TRANSACTIONS_FILE, 'utf8');
      transactionsDb = JSON.parse(transactionsData);
      console.log('✅ Transactions database loaded from transactions.json');
    } else {
      fs.writeFileSync(TRANSACTIONS_FILE, JSON.stringify([]));
      console.log('✨ Created new transactions.json file.');
    }
  } catch (err) {
    console.error('❌ Error reading database files:', err.message);
  }
}

// Helper: Generate a secure random OTP
function generateOtp(length = 6) {
  return crypto.randomInt(0, 10 ** length).toString().padStart(length, '0');
}

// Helper: SHA256 Hash for passwords
function sha256(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

function saveUsers() {
  fs.writeFileSync(USERS_FILE, JSON.stringify(usersDb, null, 2));
}

function saveTransactions() {
  fs.writeFileSync(TRANSACTIONS_FILE, JSON.stringify(transactionsDb, null, 2));
}

// Helper: FNV-1a Hash for integrity (matches frontend logic)
function generateHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  }
  return h.toString(16).toUpperCase().padStart(8, '0');
}

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', timestamp: new Date().toISOString() });
});

// Middleware for admin authentication
const requireAdminAuth = (req, res, next) => {
  const providedKey = req.headers['x-admin-api-key'];
  if (!ADMIN_API_KEY || providedKey !== ADMIN_API_KEY) {
    return res.status(403).json({ code: 'E403', msg: 'Forbidden: Invalid or missing admin API key.' });
  }
  next();
};

// Admin login endpoint
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ code: 'E400', msg: 'Username and password are required.' });
  }
  
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    // Generate a session token (in production, use JWT or proper session management)
    const sessionToken = crypto.randomBytes(32).toString('hex');
    res.json({ 
      success: true, 
      token: sessionToken,
      msg: 'Admin login successful.' 
    });
  } else {
    res.status(401).json({ code: 'E401', msg: 'Invalid admin credentials.' });
  }
});

app.post('/api/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ msg: 'Phone number is required.' });
  }

  const otp = generateOtp();
  const expires = Date.now() + 5 * 60 * 1000; // 5-minute expiry

  otpStore[phone] = { code: otp, expires };

  if (twilioClient) {
    try {
      await twilioClient.messages.create({
        body: `Your UNI-Pay verification code is: ${otp}. It is valid for 5 minutes.`,
        from: TWILIO_PHONE_NUMBER,
        to: phone
      });
      console.log(`✔️ OTP SMS sent to ${phone}`);
      res.json({ success: true, msg: `OTP sent to ${phone}` });
    } catch (error) {
      console.error('❌ Twilio Error:', error.message);
      res.status(500).json({ msg: 'Failed to send OTP. Please check the phone number format (+E.164).' });
    }
  } else {
    res.json({ success: true, msg: `OTP sent to ${phone}`, simulatedOtp: otp });
  }
});

app.get('/api/admin/transactions', requireAdminAuth, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search ? req.query.search.toLowerCase() : '';

  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  // Return transactions sorted by most recent first
  let sorted = [...transactionsDb].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  if (search) {
    sorted = sorted.filter(t => 
      t.txId.toLowerCase().includes(search) ||
      t.invId.toLowerCase().includes(search) ||
      (t.phone && t.phone.includes(search)) ||
      t.provider.toLowerCase().includes(search)
    );
  }

  const paginatedData = sorted.slice(startIndex, endIndex);

  res.json({
    data: paginatedData,
    meta: {
      total: sorted.length,
      page,
      limit,
      totalPages: Math.ceil(sorted.length / limit) || 1
    }
  });
});

app.post('/api/register', (req, res) => {
  const { name, phone, email, password } = req.body;

  if (usersDb[phone]) {
    return res.status(409).json({ code: 'E011', msg: 'An account with this phone number already exists.' });
  }

  const passwordHash = sha256(password);
  const newUser = { name, phone, email, passwordHash, joined: new Date().toISOString() };
  usersDb[phone] = newUser;
  saveUsers();

  console.log(`✅ New user registered: ${name} (${phone})`);

  const { passwordHash: _, ...safeUser } = newUser;
  res.status(201).json(safeUser);
});

app.post('/api/login', (req, res) => {
  const { phone, password } = req.body;
  const user = usersDb[phone];

  if (!user) {
    return res.status(404).json({ code: 'E012', msg: 'No account found with this phone number.' });
  }

  const passwordHash = sha256(password);
  if (user.passwordHash !== passwordHash) {
    return res.status(401).json({ code: 'E013', msg: 'Incorrect password.' });
  }

  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

app.post('/api/lookup', (req, res) => {
  const { uni, invId } = req.body;
  
  if (!db[uni]) {
    return res.status(404).json({ code: 'E004', msg: 'University not found.' });
  }

  const invoice = db[uni][invId];
  if (!invoice) {
    return res.status(404).json({ code: 'E004', msg: 'Invoice not found.' });
  }

  // Return invoice details
  res.json({ ...invoice, id: invId, uni });
});

app.post('/api/pay', (req, res) => {
  const { invId, amount, provider, phone, idemKey, otp } = req.body;

  // --- OTP Verification ---
  const storedOtp = otpStore[phone];
  if (!storedOtp || storedOtp.expires < Date.now()) {
    delete otpStore[phone];
    return res.status(400).json({ code: 'E007', msg: 'OTP is invalid or has expired. Please request a new one.' });
  }
  if (storedOtp.code !== otp) {
    // NOTE: In a real app, you would add rate limiting for OTP attempts here.
    return res.status(400).json({ code: 'E007', msg: 'Incorrect OTP.' });
  }
  // --- End OTP Verification ---

  // OTP is correct, proceed with payment and clear the used OTP
  delete otpStore[phone];

  // Simulate network latency (0.5s - 1.5s)
  const delay = 500 + Math.random() * 1000;

  setTimeout(() => {
    const txId = 'UPAY' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const timestamp = new Date().toISOString();
    
    // Generate integrity hash
    const integrity = generateHash(`${txId}|${invId}|${amount}|${provider}`);

    const transactionRecord = {
      txId,
      invId,
      amount,
      provider,
      phone, // In a real app, never return full phone if not needed
      timestamp,
      integrity
    };

    transactionsDb.push(transactionRecord);
    saveTransactions();
    console.log(`💰 Payment Processed & Logged: ${invId} via ${provider} (Ref: ${txId})`);

    res.json(transactionRecord);
  }, delay);
});

// Start Server
loadData();
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 UNI-Pay MW Backend Server Started Successfully!');
  console.log('='.repeat(60));
  console.log(`\n📍 Server URL: http://localhost:${PORT}`);
  console.log(`📍 API Base: http://localhost:${PORT}/api`);
  console.log(`\n🔐 Admin Credentials:`);
  console.log(`   Username: ${ADMIN_CREDENTIALS.username}`);
  console.log(`   Password: ${ADMIN_CREDENTIALS.password}`);
  console.log(`\n✅ Features Enabled:`);
  console.log(`   • User Registration & Login`);
  console.log(`   • Invoice Lookup`);
  console.log(`   • OTP Payment Verification`);
  console.log(`   • Admin Dashboard (Protected)`);
  console.log(`   • Transaction History`);
  console.log(`\n⚠️  Security Notice:`);
  console.log(`   Change admin credentials in .env before production!`);
  console.log('\n' + '='.repeat(60) + '\n');
});