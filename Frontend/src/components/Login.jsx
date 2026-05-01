import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Login({ setAuthToken }) {
  const [isRegistering, setIsRegistering] = useState(false); // NEW: Toggle state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        // --- REGISTRATION LOGIC ---
        await axios.post('http://localhost:5000/api/auth/register', { email, password });
        toast.success('Account created! Please sign in.');
        setIsRegistering(false); // Flip back to login screen
        setPassword(''); // Clear password field for security
      } else {
        // --- LOGIN LOGIC ---
        const response = await axios.post('http://localhost:5000/api/auth/login', { email, password });
        const { token } = response.data;
        localStorage.setItem('logiwood_token', token);
        setAuthToken(token);
        toast.success('Welcome back to Logiwood!');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-gray-100 transition-all">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Logiwood</h1>
          <p className="text-gray-500 mt-2">
            {isRegistering ? 'Create New Admin Account' : 'Admin Portal Login'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="admin@logiwood.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          >
            {loading ? 'Processing...' : (isRegistering ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        {/* NEW: The Toggle Button */}
        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            {isRegistering ? 'Already have an account? Sign in' : 'Need an account? Register here'}
          </button>
        </div>

      </div>
    </div>
  );
}