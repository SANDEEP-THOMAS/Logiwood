import { useState } from 'react';
import axios from 'axios';

export default function AddLogForm({ onLogAdded, authToken }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form State
  const [sku, setSku] = useState('');
  const [type, setType] = useState('Sawn');
  const [lengthFt, setLengthFt] = useState('');
  const [widthIn, setWidthIn] = useState('');
  const [thicknessIn, setThicknessIn] = useState('');
  const [girthIn, setGirthIn] = useState('');
  const [pricePerCft, setPricePerCft] = useState('');
  const [image, setImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault(); // Stop the page from refreshing
    setLoading(true);
    setError('');

    // 1. Initialize FormData (This is required for sending files!)
    const formData = new FormData();
    formData.append('sku', sku);
    formData.append('type', type);
    formData.append('lengthFt', lengthFt);
    formData.append('pricePerCft', pricePerCft);
    formData.append('image', image); // Attach the actual file

    // 2. Conditionally append dimensions based on type
    if (type === 'Sawn') {
      formData.append('widthIn', widthIn);
      formData.append('thicknessIn', thicknessIn);
    } else {
      formData.append('girthIn', girthIn);
    }

    try {
      // 3. Send to your Express Backend WITH the JWT VIP Pass
      const response = await axios.post('http://localhost:5000/api/logs', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${authToken}` // The Bouncer checks this line!
        }
      });

      // 4. Success! Clear the form and tell the parent component to refresh
      setSku(''); 
      setLengthFt(''); 
      setWidthIn(''); 
      setThicknessIn(''); 
      setGirthIn(''); 
      setPricePerCft(''); 
      setImage(null);
      
      // Reset the file input visually
      document.getElementById('file-upload').value = '';
      
      onLogAdded(response.data.log); 
      setLoading(false);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong while uploading');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-8">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Inventory</h2>
      
      {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm font-semibold">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Row 1: Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
            <input type="text" required value={sku} onChange={(e) => setSku(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. TEAK-003" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Log Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="Sawn">Sawn (Planks/Beams)</option>
              <option value="Round">Round (Whole Logs)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price per CFT (₹)</label>
            <input type="number" required value={pricePerCft} onChange={(e) => setPricePerCft(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
        </div>

        {/* Row 2: Dynamic Dimensions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Length (Feet)</label>
            <input type="number" required value={lengthFt} onChange={(e) => setLengthFt(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          
          {type === 'Sawn' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Width (Inches)</label>
                <input type="number" required value={widthIn} onChange={(e) => setWidthIn(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thickness (Inches)</label>
                <input type="number" required value={thicknessIn} onChange={(e) => setThicknessIn(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Girth/Circumference (Inches)</label>
              <input type="number" required value={girthIn} onChange={(e) => setGirthIn(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          )}
        </div>

        {/* Row 3: Image Upload & Submit */}
        <div className="flex flex-col md:flex-row items-end gap-4">
          <div className="flex-grow w-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Photo</label>
            <input 
              id="file-upload"
              type="file" 
              accept="image/*" 
              required
              onChange={(e) => setImage(e.target.files[0])} // Grabs the actual file object
              className="w-full border border-gray-300 rounded-lg p-1.5 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
            />
          </div>
          <button type="submit" disabled={loading} className="w-full md:w-auto px-8 py-2.5 bg-blue-600 text-white font-bold rounded-lg shadow hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
            {loading ? 'Uploading to Cloudinary...' : 'Save to Inventory'}
          </button>
        </div>
      </form>
    </div>
  );
}