// Test script to check user API endpoint
const testUserAPI = async () => {
  try {
    console.log('Testing user API...');
    
    // Test user ID 2 (john_admin)
    const response = await fetch('/api/users/2');
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    if (response.ok) {
      const userData = await response.json();
      console.log('User data:', userData);
    } else {
      const errorText = await response.text();
      console.log('Error response:', errorText);
    }
  } catch (error) {
    console.error('Fetch error:', error);
  }
};

testUserAPI();