import { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import AddLogForm from './components/AddLogForm';
import Login from './components/Login'; // NEW: Import Login Screen
import TimberCalculator from './components/TimberCalculator';

function App() {
  // NEW: Authentication State
  const [authToken, setAuthToken] = useState(localStorage.getItem('logiwood_token') || null);
  
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkus, setSelectedSkus] = useState([]);
  const [isGeneratingQuote, setIsGeneratingQuote] = useState(false);

  // NEW: Logout Function
  const handleLogout = () => {
    localStorage.removeItem('logiwood_token');
    setAuthToken(null);
    setLogs([]); // Clear sensitive data from screen
    toast.success('Logged out successfully');
  };

  // Only fetch logs if we are logged in
  useEffect(() => {
    if (!authToken) return;

    const fetchLogs = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/logs', {
          // Pass the token to the GET route just in case you locked it
          headers: { Authorization: `Bearer ${authToken}` } 
        });
        setLogs(response.data); 
        setLoading(false);
      } catch (error) {
        console.error("Error fetching logs:", error);
        toast.error("Session expired or unauthorized.");
        handleLogout(); // Kick them out if token is invalid
      }
    };
    fetchLogs();
  }, [authToken]);

  const handleLogAdded = (newLog) => {
    setLogs([newLog, ...logs]);
    toast.success("Log successfully added to inventory!");
  };

  const toggleSelection = (sku) => {
    setSelectedSkus(prev => 
      prev.includes(sku) ? prev.filter(s => s !== sku) : [...prev, sku]              
    );
  };

  const generateQuote = async () => {
    if (selectedSkus.length === 0) return;
    
    const toastId = toast.loading('Generating your PDF Quotation...');
    setIsGeneratingQuote(true);

    try {
      const response = await axios.post('http://localhost:5000/api/logs/quote', 
        { skus: selectedSkus }, 
        { 
          responseType: 'blob',
          // CRITICAL: We must attach the VIP pass to get the PDF!
          headers: { Authorization: `Bearer ${authToken}` } 
        } 
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Logiwood_Quotation.pdf');
      document.body.appendChild(link);
      link.click(); 
      link.remove(); 

      setIsGeneratingQuote(false);
      setSelectedSkus([]); 
      toast.success('Quotation downloaded!', { id: toastId });
      
    } catch (error) {
      console.error("Error generating quote:", error);
      setIsGeneratingQuote(false);
      toast.error("Failed to generate quote. You might need to log in again.", { id: toastId });
    }
  };

  // --- RENDERING LOGIC ---

  // 1. If not logged in, show the Login Screen
  if (!authToken) {
    return (
      <>
        <Toaster position="bottom-right" />
        <Login setAuthToken={setAuthToken} />
      </>
    );
  }

  // 2. If logged in, show the Dashboard
  return (
    <div className="min-h-screen bg-gray-50 p-8 pb-24">
      <Toaster position="bottom-right" reverseOrder={false} />
      
      {/* UPDATED HEADER: Now with a Logout Button */}
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Logiwood Inventory</h1>
          <p className="text-gray-600">Admin B2B Dashboard</p>
        </div>
        <button 
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
        >
          Logout
        </button>
      </header>


      <TimberCalculator/>







      {/* We must also pass the token down to the AddLogForm so it can upload! */}
      <AddLogForm onLogAdded={handleLogAdded} authToken={authToken} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
           [...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 h-[350px] animate-pulse">
              <div className="w-full h-48 bg-gray-200"></div>
              <div className="p-5 space-y-4">
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))
        ) : (
          logs.map((log) => {
            const isSelected = selectedSkus.includes(log.sku);
            return (
              <div key={log._id} className={`bg-white rounded-xl shadow-md overflow-hidden border-2 transition-all duration-200 ${isSelected ? 'border-blue-600 ring-4 ring-blue-100 transform scale-[1.02]' : 'border-gray-200'}`}>
                <div className="relative">
                  <img src={log.imageUrl} alt={log.sku} className="w-full h-48 object-cover"/>
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-lg border border-gray-200 z-10 flex items-center justify-center hover:bg-white transition-colors">
                    <input type="checkbox" checked={isSelected} onChange={() => toggleSelection(log.sku)} className="w-6 h-6 cursor-pointer accent-blue-600 rounded"/>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-center mb-2">
                    <h2 className="text-xl font-bold text-gray-800">{log.sku}</h2>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">{log.type}</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1 mb-4">
                    <p>Volume: <span className="font-medium text-gray-900">{log.volumeCft} CFT</span></p>
                    <p>Price/CFT: <span className="font-medium text-gray-900">₹{log.pricePerCft}</span></p>
                  </div>
                  <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-gray-500 text-sm">Total Value</span>
                    <span className="text-lg font-bold text-blue-600">₹{log.totalPrice}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedSkus.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.1)] p-4 animate-slide-up z-50">
          <div className="max-w-4xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 text-blue-800 font-bold w-10 h-10 flex items-center justify-center rounded-full">{selectedSkus.length}</div>
              <span className="font-semibold text-gray-700">Logs Selected</span>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setSelectedSkus([])} className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">Cancel</button>
              <button onClick={generateQuote} disabled={isGeneratingQuote} className="px-8 py-3 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 transition-colors flex items-center gap-2">
                {isGeneratingQuote ? 'Generating PDF...' : 'Download Quotation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;