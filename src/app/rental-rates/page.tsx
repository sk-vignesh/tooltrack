'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Save, DollarSign } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { Items, RentalRates } from '@/lib/store';
import type { Item, RentalRate } from '@/lib/types';

export default function RentalRatesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Item[]>([]);
  const [rates, setRates] = useState<RentalRate[]>([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ dailyRate: 0, weeklyRate: 0, monthlyRate: 0 });

  useEffect(() => {
    Items.getAll().then(setItems);
    RentalRates.getAll().then(setRates);
  }, []);

  const reload = () => { RentalRates.getAll().then(setRates); };

  const enriched = useMemo(() => {
    return items
      .filter(item => {
        if (!search) return true;
        return item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.model.toLowerCase().includes(search.toLowerCase()) ||
          item.category.toLowerCase().includes(search.toLowerCase());
      })
      .map(item => {
        const rate = rates.find(r => r.itemId === item.id);
        return { item, rate };
      });
  }, [items, rates, search]);

  const startEdit = (rate: RentalRate) => {
    setEditingId(rate.id);
    setEditValues({ dailyRate: rate.dailyRate, weeklyRate: rate.weeklyRate, monthlyRate: rate.monthlyRate });
  };

  const saveEdit = async (rateId: string) => {
    await RentalRates.update(rateId, editValues);
    setEditingId(null);
    reload();
    showToast('Rental rate updated');
  };

  const cancelEdit = () => { setEditingId(null); };

  return (
    <>
      <div className="page-header">
        <h1>Rental Rates</h1>
        <p>Manage daily, weekly, and monthly rental rates for each piece of equipment</p>
      </div>

      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="form-input" placeholder="Search by name, model, or category…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Equipment</th>
                <th>Category</th>
                <th>Model</th>
                <th style={{ textAlign: 'right' }}>Daily Rate</th>
                <th style={{ textAlign: 'right' }}>Weekly Rate</th>
                <th style={{ textAlign: 'right' }}>Monthly Rate</th>
                <th style={{ width: 80 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {enriched.length === 0 ? (
                <tr><td colSpan={7}>
                  <div className="empty-state">
                    <DollarSign size={40} />
                    <h3>No rates found</h3>
                    <p>Try adjusting your search</p>
                  </div>
                </td></tr>
              ) : enriched.map(({ item, rate }) => {
                const isEditing = rate && editingId === rate.id;
                return (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td><span className="text-sm text-muted">{item.category}</span></td>
                    <td><code className="font-mono text-sm">{item.model}</code></td>
                    <td style={{ textAlign: 'right' }}>
                      {isEditing ? (
                        <input type="number" className="form-input" style={{ width: 100, textAlign: 'right' }}
                          value={editValues.dailyRate} onChange={e => setEditValues({ ...editValues, dailyRate: +e.target.value })} />
                      ) : (
                        <span className="cost-value">${rate?.dailyRate.toLocaleString() || '—'}</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {isEditing ? (
                        <input type="number" className="form-input" style={{ width: 100, textAlign: 'right' }}
                          value={editValues.weeklyRate} onChange={e => setEditValues({ ...editValues, weeklyRate: +e.target.value })} />
                      ) : (
                        <span className="cost-value">${rate?.weeklyRate.toLocaleString() || '—'}</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {isEditing ? (
                        <input type="number" className="form-input" style={{ width: 100, textAlign: 'right' }}
                          value={editValues.monthlyRate} onChange={e => setEditValues({ ...editValues, monthlyRate: +e.target.value })} />
                      ) : (
                        <span className="cost-value">${rate?.monthlyRate.toLocaleString() || '—'}</span>
                      )}
                    </td>
                    <td>
                      {rate && (
                        isEditing ? (
                          <div className="flex gap-sm">
                            <button className="btn btn-primary btn-sm btn-icon" onClick={() => saveEdit(rate.id)} title="Save">
                              <Save size={15} />
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={cancelEdit}>Cancel</button>
                          </div>
                        ) : (
                          <button className="btn btn-ghost btn-sm" onClick={() => startEdit(rate)}>
                            Edit
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
