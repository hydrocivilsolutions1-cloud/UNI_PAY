// Test script to verify admin login functionality
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000/api';

async function testAdminLogin() {
  console.log('🧪 Testing Admin Login Functionality...\n');
  
  try {
    // Test 1: Valid credentials
    console.log('Test 1: Valid admin credentials');
    const validResponse = await fetch(`${BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const validData = await validResponse.json();
    
    if (validResponse.ok && validData.success) {
      console.log('✅ PASS: Admin login successful');
      console.log(`   Token: ${validData.token.substring(0, 20)}...`);
    } else {
      console.log('❌ FAIL: Admin login failed');
    }
    
    // Test 2: Invalid credentials
    console.log('\nTest 2: Invalid admin credentials');
    const invalidResponse = await fetch(`${BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'wrongpassword' })
    });
    
    if (invalidResponse.status === 401) {
      console.log('✅ PASS: Invalid credentials rejected correctly');
    } else {
      console.log('❌ FAIL: Invalid credentials not handled properly');
    }
    
    // Test 3: Missing credentials
    console.log('\nTest 3: Missing credentials');
    const missingResponse = await fetch(`${BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    
    if (missingResponse.status === 400) {
      console.log('✅ PASS: Missing credentials handled correctly');
    } else {
      console.log('❌ FAIL: Missing credentials not validated');
    }
    
    console.log('\n✨ All tests completed!\n');
    
  } catch (error) {
    console.error('❌ Error running tests:', error.message);
    console.log('\n⚠️  Make sure the server is running: node server.js\n');
  }
}

testAdminLogin();
