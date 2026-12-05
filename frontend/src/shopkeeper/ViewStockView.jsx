import React, { useState } from 'react';

export default function ViewStockView({ products, onQuickToggleAvailability, onBack }) {
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredProducts = products.filter((item) => {
    const matchesSearch = item.productName.toLowerCase().includes(searchText.trim().toLowerCase());
    const matchesFilter = filterStatus === 'All' || item.availability === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ margin: 0, color: '#097C87' }}>View Stock ({products.length})</h2>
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

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="Search products (e.g., Paneer)..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{
            flex: '1 1 220px',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
          }}
        />
        {['All', 'In Stock', 'Out of Stock'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            style={{
              backgroundColor: filterStatus === status ? '#097C87' : '#f3f4f6',
              color: filterStatus === status ? '#ffffff' : '#111827',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              padding: '10px 14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <p style={{ color: '#4b5563' }}>No matching products found.</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '14px',
          }}
        >
          {filteredProducts.map((product) => {
            const isInStock = product.availability === 'In Stock';
            return (
              <div
                key={product.productId}
                style={{
                  border: `1px solid ${isInStock ? '#A1CCA6' : '#FCA47C'}`,
                  borderRadius: '12px',
                  padding: '16px',
                  backgroundColor: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', color: '#111827' }}>{product.productName}</h3>
                  <span
                    style={{
                      backgroundColor: isInStock ? '#dcfce7' : '#ffedd5',
                      color: isInStock ? '#166534' : '#9a3412',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    {product.availability}
                  </span>
                </div>

                <p style={{ margin: '8px 0 4px', fontSize: '13px', color: '#4b5563' }}>
                  Quantity: {product.quantity || 'Standard'}
                </p>
                <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#6b7280' }}>
                  Updated: {product.updatedAt}
                </p>

                <button
                  type="button"
                  onClick={() => onQuickToggleAvailability(product.productId)}
                  style={{
                    width: '100%',
                    backgroundColor: isInStock ? '#FCA47C' : '#097C87',
                    color: isInStock ? '#111827' : '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isInStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
