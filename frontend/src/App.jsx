import React from 'react';
import ShopkeeperApp from './shopkeeper/ShopkeeperApp';

export default function App() {
  return (
    <div>
      <div
        style={{
          backgroundColor: '#F9D779',
          color: '#111827',
          padding: '6px 16px',
          fontSize: '12px',
          fontWeight: 600,
          textAlign: 'center',
        }}
      >
        Dukan Connect  Member 2 Shopkeeper Frontend Demo (Local Mock Data)
      </div>
      <ShopkeeperApp />
    </div>
  );
}
