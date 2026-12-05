import React, { useState } from 'react';
import ShopkeeperApp from './shopkeeper/ShopkeeperApp';
import CustomerApp from './customer/CustomerApp';
import './customer/customer.css';

export default function App() {
  const [view, setView] = useState('customer');

  if (view === 'shopkeeper') {
    return (
      <div>
        <div style={{ background: '#0f172a', color: '#ffffff', padding: '8px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
          <span>Dukan Connect · Shopkeeper Mode</span>
          <button
            type="button"
            onClick={() => setView('customer')}
            style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #475569', background: '#1e293b', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
          >
            Switch to Customer View
          </button>
        </div>
        <ShopkeeperApp />
      </div>
    );
  }

  return <CustomerApp onSwitchToShopkeeper={() => setView('shopkeeper')} />;
}
