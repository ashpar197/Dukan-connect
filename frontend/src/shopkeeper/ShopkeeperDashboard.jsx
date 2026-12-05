import React from 'react';

export default function ShopkeeperDashboard({
  shop,
  products,
  onToggleShopStatus,
  onNavigate,
}) {
  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.availability === 'In Stock').length;
  const outOfStockCount = products.filter((p) => p.availability === 'Out of Stock').length;

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '900px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          backgroundColor: '#f4fbfb',
          border: '1px solid #A1CCA6',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '20px',
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: '13px', color: '#097C87', fontWeight: 600 }}>
            SHOPKEEPER DASHBOARD
          </p>
          <h2 style={{ margin: '4px 0', color: '#111827' }}>{shop.shopName}</h2>
          <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>
            Status:{' '}
            <strong style={{ color: shop.isOpen ? '#097C87' : '#b45309' }}>
              {shop.isOpen ? 'OPEN' : 'CLOSED'}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleShopStatus}
          style={{
            backgroundColor: shop.isOpen ? '#FCA47C' : '#097C87',
            color: shop.isOpen ? '#111827' : '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 18px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {shop.isOpen ? 'Set Shop CLOSED' : 'Set Shop OPEN'}
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div style={{ border: '1px solid #d1d5db', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '13px', color: '#4b5563' }}>Total Products</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#097C87' }}>{totalProducts}</div>
        </div>
        <div style={{ border: '1px solid #A1CCA6', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '13px', color: '#4b5563' }}>In Stock</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#097C87' }}>{inStockCount}</div>
        </div>
        <div style={{ border: '1px solid #FCA47C', borderRadius: '10px', padding: '16px' }}>
          <div style={{ fontSize: '13px', color: '#4b5563' }}>Out of Stock</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: '#c2410c' }}>{outOfStockCount}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => onNavigate('update')}
          style={{
            backgroundColor: '#097C87',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 18px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Update Stock
        </button>
        <button
          type="button"
          onClick={() => onNavigate('view')}
          style={{
            backgroundColor: '#A1CCA6',
            color: '#111827',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 18px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          View Stock
        </button>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          style={{
            backgroundColor: '#F9D779',
            color: '#111827',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 18px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Shop Profile
        </button>
      </div>
    </div>
  );
}
