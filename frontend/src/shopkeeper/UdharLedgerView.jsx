import React, { useState } from 'react';

const INITIAL_UDHAR = [
  { id: 'u1', customerName: 'Ramesh Kulkarni', phone: '98220 45120', items: 'Amul Milk (2L), Brown Bread', amount: 185, status: 'Pending', date: 'Today, 9:15 AM' },
  { id: 'u2', customerName: 'Sunita Deshmukh', phone: '97654 11209', items: 'Basmati Rice (5kg), Toor Dal (1kg)', amount: 740, status: 'Pending', date: 'Yesterday, 6:40 PM' },
  { id: 'u3', customerName: 'Suresh Jadhav', phone: '98901 77341', items: 'Paneer (500g), Curd', amount: 260, status: 'Settled', date: '03 Dec, 11:20 AM' },
];

export default function UdharLedgerView({ entries: externalEntries, onUpdateEntries }) {
  const [localEntries, setLocalEntries] = useState(INITIAL_UDHAR);
  const entries = externalEntries ?? localEntries;
  const setEntries = onUpdateEntries ?? setLocalEntries;

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [items, setItems] = useState('');
  const [amount, setAmount] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const totalPending = entries
    .filter((e) => e.status === 'Pending')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const totalSettled = entries
    .filter((e) => e.status === 'Settled')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const handleAddEntry = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !amount || Number(amount) <= 0) return;

    const newEntry = {
      id: 'u-' + Date.now(),
      customerName: customerName.trim(),
      phone: phone.trim() || 'Not provided',
      items: items.trim() || 'General groceries',
      amount: Number(amount),
      status: 'Pending',
      date: 'Just now',
    };

    setEntries([newEntry, ...entries]);
    setCustomerName('');
    setPhone('');
    setItems('');
    setAmount('');
  };

  const toggleStatus = (id) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id
          ? { ...entry, status: entry.status === 'Pending' ? 'Settled' : 'Pending', date: 'Updated just now' }
          : entry
      )
    );
  };

  const filteredEntries = entries.filter((entry) => {
    const matchesStatus = filter === 'All' || entry.status === filter;
    const q = search.toLowerCase();
    const matchesQuery =
      entry.customerName.toLowerCase().includes(q) ||
      entry.items.toLowerCase().includes(q) ||
      entry.phone.includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ background: '#fff7ed', border: '1px solid #fdba74', borderRadius: '12px', padding: '18px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: '#9a3412', fontWeight: 600 }}>TOTAL PENDING UDHAR</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#c2410c', marginTop: '6px' }}>₹{totalPending}</div>
        </div>
        <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '12px', padding: '18px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: '#166534', fontWeight: 600 }}>SETTLED AMOUNT</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#15803d', marginTop: '6px' }}>₹{totalSettled}</div>
        </div>
        <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '18px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: '#475569', fontWeight: 600 }}>ACTIVE CUSTOMERS</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f766e', marginTop: '6px' }}>
            {entries.filter((e) => e.status === 'Pending').length}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddEntry}
        style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Customer Name *</label>
          <input
            type="text"
            placeholder="e.g. Amit Patil"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Phone (Optional)</label>
          <input
            type="text"
            placeholder="e.g. 98220 12345"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Items Taken</label>
          <input
            type="text"
            placeholder="e.g. Milk, Sugar 1kg"
            value={items}
            onChange={(e) => setItems(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Amount () *</label>
          <input
            type="number"
            min="1"
            placeholder="e.g. 150"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />
        </div>
        <button
          type="submit"
          style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', background: '#0f766e', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
        >
          + Add Udhar
        </button>
      </form>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'Pending', 'Settled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: filter === tab ? '#0f766e' : '#ffffff',
                color: filter === tab ? '#ffffff' : '#334155',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search customer or item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', minWidth: '220px' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredEntries.map((entry) => (
          <div
            key={entry.id}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                {entry.customerName}{' '}
                <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748b' }}>({entry.phone})</span>
              </div>
              <div style={{ fontSize: '14px', color: '#334155', marginTop: '4px' }}>{entry.items}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{entry.date}</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: entry.status === 'Pending' ? '#c2410c' : '#15803d' }}>
                  {entry.amount}
                </div>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: entry.status === 'Pending' ? '#ffedd5' : '#dcfce7',
                    color: entry.status === 'Pending' ? '#9a3412' : '#166534',
                  }}
                >
                  {entry.status.toUpperCase()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleStatus(entry.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: entry.status === 'Pending' ? '#16a34a' : '#e2e8f0',
                  color: entry.status === 'Pending' ? '#ffffff' : '#334155',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {entry.status === 'Pending' ? 'Mark Settled' : 'Reopen'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
