'use client';

import { useState, useEffect, useMemo } from 'react';
import { FileBarChart, Download, DollarSign, TrendingUp } from 'lucide-react';
import { Items, Jobs, IssuedEquipments, RentalRates } from '@/lib/store';
import type { Item, Job, IssuedEquipment } from '@/lib/types';

export default function ReportsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [issued, setIssued] = useState<IssuedEquipment[]>([]);

  useEffect(() => {
    Items.getAll().then(setItems);
    Jobs.getAll().then(setJobs);
    IssuedEquipments.getAll().then(setIssued);
  }, []);

  // Per-job cost breakdown
  const jobReport = useMemo(() => {
    const map: Record<string, { job: Job; items: { item: Item | undefined; iss: IssuedEquipment }[]; total: number }> = {};
    issued.forEach(iss => {
      if (!map[iss.jobId]) {
        const job = jobs.find(j => j.id === iss.jobId);
        if (!job) return;
        map[iss.jobId] = { job, items: [], total: 0 };
      }
      const item = items.find(i => i.id === iss.itemId);
      map[iss.jobId].items.push({ item, iss });
      map[iss.jobId].total += iss.totalCost;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [items, jobs, issued]);

  const grandTotal = jobReport.reduce((sum, r) => sum + r.total, 0);
  const maxJobCost = jobReport.length > 0 ? jobReport[0].total : 1;

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    issued.forEach(iss => {
      const item = items.find(i => i.id === iss.itemId);
      const cat = item?.category || 'Unknown';
      map[cat] = (map[cat] || 0) + iss.totalCost;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [items, issued]);

  const maxCatCost = categoryBreakdown.length > 0 ? categoryBreakdown[0][1] : 1;

  const catColors = [
    'linear-gradient(90deg, #00d68f, #00b377)',
    'linear-gradient(90deg, #3b82f6, #2563eb)',
    'linear-gradient(90deg, #f5a623, #e09100)',
    'linear-gradient(90deg, #a855f7, #8b3fd4)',
    'linear-gradient(90deg, #ff4757, #e0333f)',
  ];

  return (
    <>
      <div className="page-header page-header-actions">
        <div>
          <h1>Job Cost Report</h1>
          <p>Comprehensive tool rental cost breakdown across all jobs</p>
        </div>
        <button className="btn btn-secondary" onClick={() => window.print()}>
          <Download size={18} /> Export / Print
        </button>
      </div>

      {/* Summary */}
      <div className="kpi-grid">
        <div className="kpi-card" style={{ '--kpi-color': '#00d68f', '--kpi-color-dim': 'rgba(0,214,143,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><DollarSign size={22} /></div>
          <div className="kpi-value">${grandTotal.toLocaleString()}</div>
          <div className="kpi-label">Grand Total — All Jobs</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#3b82f6', '--kpi-color-dim': 'rgba(59,130,246,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><FileBarChart size={22} /></div>
          <div className="kpi-value">{jobReport.length}</div>
          <div className="kpi-label">Jobs with Tool Costs</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#a855f7', '--kpi-color-dim': 'rgba(168,85,247,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><TrendingUp size={22} /></div>
          <div className="kpi-value">{issued.length}</div>
          <div className="kpi-label">Total Issuances</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#f5a623', '--kpi-color-dim': 'rgba(245,166,35,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><DollarSign size={22} /></div>
          <div className="kpi-value">${jobReport.length > 0 ? Math.round(grandTotal / jobReport.length).toLocaleString() : 0}</div>
          <div className="kpi-label">Average Cost per Job</div>
        </div>
      </div>

      {/* Charts side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        {/* Job cost bar chart */}
        <div className="card">
          <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--space-lg)' }}>Cost by Job</h3>
          <div className="bar-chart">
            {jobReport.map(({ job, total }) => (
              <div key={job.id} className="bar-row">
                <div className="bar-label" title={job.name}>{job.name.length > 22 ? job.name.slice(0, 22) + '…' : job.name}</div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.max((total / maxJobCost) * 100, 15)}%` }}>
                    <span className="bar-value">${total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card">
          <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--space-lg)' }}>Cost by Equipment Category</h3>
          <div className="bar-chart">
            {categoryBreakdown.map(([cat, cost], idx) => (
              <div key={cat} className="bar-row">
                <div className="bar-label" title={cat}>{cat.length > 22 ? cat.slice(0, 22) + '…' : cat}</div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.max((cost / maxCatCost) * 100, 15)}%`, background: catColors[idx % catColors.length] }}>
                    <span className="bar-value">${cost.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed per-job tables */}
      {jobReport.map(({ job, items: jobItems, total }) => (
        <div key={job.id} className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="flex items-center justify-between mb-lg">
            <div>
              <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{job.name}</h3>
              <p className="text-sm text-muted">{job.jobNumber} · {job.client} · {job.location}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="cost-value large">${total.toLocaleString()}</div>
              <div className="text-xs text-muted">Total Tool Cost</div>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Issued</th>
                  <th>Return</th>
                  <th>Days</th>
                  <th>Daily Rate</th>
                  <th>Total Cost</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {jobItems.map(({ item, iss }) => {
                  const days = Math.ceil(
                    (new Date(iss.actualReturnDate || iss.expectedReturnDate).getTime() - new Date(iss.issuedDate).getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <tr key={iss.id}>
                      <td style={{ fontWeight: 500 }}>{item?.name || iss.itemId}</td>
                      <td className="text-sm text-muted">{item?.category || '—'}</td>
                      <td>{iss.quantity}</td>
                      <td className="text-sm">{iss.issuedDate}</td>
                      <td className="text-sm">{iss.actualReturnDate || iss.expectedReturnDate}</td>
                      <td>{days}</td>
                      <td className="cost-value">${iss.dailyRate}</td>
                      <td className="cost-value font-bold">${iss.totalCost.toLocaleString()}</td>
                      <td>
                        <span className={'badge badge-' + iss.status.toLowerCase()}>
                          <span className="badge-dot"></span>{iss.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                <tr style={{ background: 'var(--color-bg-tertiary)' }}>
                  <td colSpan={7} style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.85rem' }}>Job Total</td>
                  <td className="cost-value font-bold">${total.toLocaleString()}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {jobReport.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <FileBarChart size={48} />
            <h3>No cost data yet</h3>
            <p>Issue equipment to jobs to see cost reports here</p>
          </div>
        </div>
      )}
    </>
  );
}
