import React, { useState } from 'react';

export default function UpdateStockView({ onConfirmStockUpdate, onBack }) {
  const [productName, setProductName] = useState('');
  const [availability, setAvailability] = useState('In Stock');
  const [quantity, setQuantity] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  function handlePreview(e) {
    e.preventDefault();
    setStatusMsg('');
    const trimmed = productName.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a product name first (for example, Paneer).');
      return;
    }
    setErrorMsg('');
    setPreviewData({
      productName: trimmed,
      availability,
      quantity: quantity.trim() || 'Standard',
    });
  }

  function handleConfirmPublish() {
    if (!previewData) return;
    onConfirmStockUpdate(previewData);
    setStatusMsg(`Confirmed & published: ${previewData.productName} is now ${previewData.availability}.`);
    setPreviewData(null);
    setProductName('');
    setQuantity('');
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, color: '#097C87' }}>Update Stock</h2>
        <button
          type="button"
          onClick={onBack}
          style={{
            backgroundColor: '#e5e7eb',
            color: '#111827',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 14px',
            cursor: 'pointer',
          }}
        >
          Back to Dashboard
        </button>
      </div>

      <form
        onSubmit={handlePreview}
        style={{
          border: '1px solid #A1CCA6',
          borderRadius: '12px',
          padding: '20px',
          backgroundColor: '#ffffff',
          marginBottom: '16px',
        }}
      >
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
            Product Name
          </label>
          <input
            type="text"
            placeholder="e.g., Paneer"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
            Availability
          </label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
            }}
          >
            <option value="In Stock">In Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
            Quantity (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g., 2 packs or 1 kg"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            backgroundColor: '#097C87',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 18px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Preview Update
        </button>
      </form>

      {errorMsg && (
        <div
          style={{
            backgroundColor: '#fff7ed',
            border: '1px solid #FCA47C',
            color: '#9a3412',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '14px',
          }}
        >
          {errorMsg}
        </div>
      )}

      {previewData && (
        <div
          style={{
            border: '2px solid #23CED9',
            backgroundColor: '#f0fdfa',
            borderRadius: '12px',
            padding: '18px',
            marginBottom: '16px',
          }}
        >
          <h3 style={{ marginTop: 0, color: '#097C87' }}>Preview Before Publishing</h3>
          <p style={{ margin: '6px 0' }}>
            <strong>Product:</strong> {previewData.productName}
          </p>
          <p style={{ margin: '6px 0' }}>
            <strong>Availability:</strong> {previewData.availability}
          </p>
          <p style={{ margin: '6px 0 14px' }}>
            <strong>Quantity:</strong> {previewData.quantity}
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={handleConfirmPublish}
              style={{
                backgroundColor: '#097C87',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Confirm & Publish
            </button>
            <button
              type="button"
              onClick={() => setPreviewData(null)}
              style={{
                backgroundColor: '#F9D779',
                color: '#111827',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 16px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Edit
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <div
          style={{
            backgroundColor: '#ecfdf5',
            border: '1px solid #A1CCA6',
            color: '#065f46',
            padding: '12px 16px',
            borderRadius: '8px',
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}
    </div>
  );
}
