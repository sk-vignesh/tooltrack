'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Package, Truck, ClipboardList, DollarSign, ArrowRight,
  TrendingUp, Clock, CheckCircle, AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import { Items, Jobs, EquipmentRequests, IssuedEquipments, RentalRates } from '@/lib/store';
import type { Item, Job, EquipmentRequest, IssuedEquipment } from '@/lib/types';

export default function DashboardPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [requests, setRequests] = useState<EquipmentRequest[]>([]);
  const [issued, setIssued] = useState<IssuedEquipment[]>([]);

  useEffect(() => {
    Items.getAll().then(setItems);
    Jobs.getAll().then(setJobs);
    EquipmentRequests.getAll().then(setRequests);
    IssuedEquipments.getAll().then(setIssued);
  }, []);

  const totalTools = items.length;
  const activeRentals = issued.filter(i => i.status === 'Issued').length;
  const pendingRequests = requests.filter(r => r.status === 'Pending').length;
  const totalCost = issued.reduce((sum, i) => sum + i.totalCost, 0);

  // Cost per job
  const jobCosts = useMemo(() => {
    const costMap: Record<string, number> = {};
    issued.forEach(i => {
      costMap[i.jobId] = (costMap[i.jobId] || 0) + i.totalCost;
    });
    return jobs
      .map(j => ({ job: j, cost: costMap[j.id] || 0 }))
      .filter(x => x.cost > 0)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5);
  }, [jobs, issued]);

  const maxCost = jobCosts.length > 0 ? jobCosts[0].cost : 1;

  // Recent activity (mock from real data)
  const activities = useMemo(() => {
    const acts: { icon: typeof Package; iconBg: string; iconColor: string; title: string; meta: string }[] = [];

    requests.slice(-3).reverse().forEach(r => {
      const job = jobs.find(j => j.id === r.jobId);
      acts.push({
        icon: r.status === 'Pending' ? Clock : CheckCircle,
        iconBg: r.status === 'Pending' ? 'rgba(245, 166, 35, 0.15)' : 'rgba(0, 214, 143, 0.15)',
        iconColor: r.status === 'Pending' ? '#f5a623' : '#00d68f',
        title: `Equipment request ${r.status === 'Pending' ? 'submitted' : r.status.toLowerCase()} — ${(r as any).items?.length ?? 1} items`,
        meta: `${r.requestedBy} · ${job?.name || 'Unknown Job'} · ${r.requestDate}`,
      });
    });

    issued.slice(-2).reverse().forEach(i => {
      const item = items.find(x => x.id === i.itemId);
      const job = jobs.find(j => j.id === i.jobId);
      acts.push({
        icon: Truck,
        iconBg: 'rgba(59, 130, 246, 0.15)',
        iconColor: '#3b82f6',
        title: `${item?.name || 'Tool'} issued (qty: ${i.quantity})`,
        meta: `${job?.name || 'Unknown Job'} · ${i.issuedDate}`,
      });
    });

    return acts.slice(0, 5);
  }, [requests, issued, items, jobs]);

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Equipment rental overview — track tools, costs, and requests at a glance</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card" style={{ '--kpi-color': '#3b82f6', '--kpi-color-dim': 'rgba(59,130,246,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><Package size={22} /></div>
          <div className="kpi-value">{totalTools}</div>
          <div className="kpi-label">Total Tools in Inventory</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#f5a623', '--kpi-color-dim': 'rgba(245,166,35,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><Truck size={22} /></div>
          <div className="kpi-value">{activeRentals}</div>
          <div className="kpi-label">Active Rentals</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#a855f7', '--kpi-color-dim': 'rgba(168,85,247,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><ClipboardList size={22} /></div>
          <div className="kpi-value">{pendingRequests}</div>
          <div className="kpi-label">Pending Requests</div>
        </div>
        <div className="kpi-card" style={{ '--kpi-color': '#00d68f', '--kpi-color-dim': 'rgba(0,214,143,0.15)' } as React.CSSProperties}>
          <div className="kpi-icon"><DollarSign size={22} /></div>
          <div className="kpi-value">${totalCost.toLocaleString()}</div>
          <div className="kpi-label">Total Rental Cost</div>
        </div>
      </div>

      {/* Main body */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
        {/* Top Jobs by Tool Cost */}
        <div className="card">
          <div className="flex items-center justify-between mb-lg">
            <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>
              <TrendingUp size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
              Top Jobs by Tool Cost
            </h3>
            <Link href="/reports" className="btn btn-ghost btn-sm">
              View Report <ArrowRight size={14} />
            </Link>
          </div>
          {jobCosts.length > 0 ? (
            <div className="bar-chart">
              {jobCosts.map(({ job, cost }) => (
                <div key={job.id} className="bar-row">
                  <div className="bar-label" title={job.name}>{job.name.length > 25 ? job.name.slice(0, 25) + '…' : job.name}</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${Math.max((cost / maxCost) * 100, 12)}%` }}>
                      <span className="bar-value">${cost.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="text-muted">No cost data yet</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-lg">
            <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>
              <Clock size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
              Recent Activity
            </h3>
          </div>
          {activities.length > 0 ? (
            <div className="activity-list">
              {activities.map((act, idx) => (
                <div key={idx} className="activity-item">
                  <div className="activity-icon" style={{ background: act.iconBg, color: act.iconColor }}>
                    <act.icon size={18} />
                  </div>
                  <div className="activity-content">
                    <div className="activity-title">{act.title}</div>
                    <div className="activity-meta">{act.meta}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="text-muted">No recent activity</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-xl)', flexWrap: 'wrap' }}>
        <Link href="/requests" className="btn btn-primary">
          <ClipboardList size={18} /> New Equipment Request
        </Link>
        <Link href="/items" className="btn btn-secondary">
          <Package size={18} /> Manage Inventory
        </Link>
        <Link href="/approvals" className="btn btn-secondary">
          <CheckCircle size={18} /> Review Approvals
          {pendingRequests > 0 && <span className="sidebar-badge">{pendingRequests}</span>}
        </Link>
      </div>
    </>
  );
}
