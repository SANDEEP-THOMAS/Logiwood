import { useState } from 'react';

export default function TimberCalculator() {
  const [type, setType] = useState('Sawn');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [thickness, setThickness] = useState('');
  const [girth, setGirth] = useState('');
  const [price, setPrice] = useState('');

  // Calculate Volume dynamically based on the current inputs
  let volume = 0;
  if (type === 'Sawn' && length && width && thickness) {
    volume = (parseFloat(length) * parseFloat(width) * parseFloat(thickness)) / 144;
  } else if (type === 'Round' && length && girth) {
    // Hoppus Quarter Girth Formula
    const quarterGirth = parseFloat(girth) / 4;
    volume = (Math.pow(quarterGirth, 2) * parseFloat(length)) / 144;
  }

  // Calculate Total Price
  const totalPrice = volume * (parseFloat(price) || 0);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-8">
      <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span>🧮</span> Quick Calculator
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* INPUT SECTION */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Timber Type</label>
            <select 
              value={type} 
              onChange={(e) => setType(e.target.value)} 
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="Sawn">Sawn (Planks/Beams)</option>
              <option value="Round">Round (Whole Logs)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Length (Ft)</label>
              <input type="number" value={length} onChange={(e) => setLength(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price/CFT (₹)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
            </div>
          </div>

          {type === 'Sawn' ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Width (In)</label>
                <input type="number" value={width} onChange={(e) => setWidth(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thickness (In)</label>
                <input type="number" value={thickness} onChange={(e) => setThickness(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Girth (In)</label>
              <input type="number" value={girth} onChange={(e) => setGirth(e.target.value)} className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0" />
            </div>
          )}
          
          <button 
            type="button" 
            onClick={() => { setLength(''); setWidth(''); setThickness(''); setGirth(''); setPrice(''); }}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            Clear Fields
          </button>
        </div>

        {/* OUTPUT SECTION */}
        <div className="bg-blue-50 rounded-xl p-6 flex flex-col justify-center border border-blue-100">
          <div className="mb-4">
            <p className="text-sm font-medium text-blue-800 uppercase tracking-wider mb-1">Total Volume</p>
            <p className="text-4xl font-black text-gray-900">
              {volume.toFixed(2)} <span className="text-xl text-gray-500 font-medium">CFT</span>
            </p>
          </div>
          <div className="pt-4 border-t border-blue-200">
            <p className="text-sm font-medium text-blue-800 uppercase tracking-wider mb-1">Estimated Value</p>
            <p className="text-3xl font-bold text-green-600">
              ₹{totalPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}