'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, DollarSign, Briefcase,
  ClipboardList, CheckSquare, Truck, FileBarChart,
  ChevronLeft, ChevronRight, Wrench, Users, Building2, CalendarClock,
  ShieldAlert, ShieldCheck, HelpCircle,
} from 'lucide-react';

const navSections = [
  {
    title: 'Overview',
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Inventory',
    items: [
      { href: '/items', label: 'Master Items', icon: Package },
      { href: '/rental-rates', label: 'Rental Rates', icon: DollarSign },
    ],
  },
  {
    title: 'Jobs & Sites',
    items: [
      { href: '/jobs', label: 'All Jobs', icon: Briefcase },
      { href: '/sites', label: 'Customer Sites', icon: Building2 },
    ],
  },
  {
    title: 'Requests',
    items: [
      { href: '/requests', label: 'Equipment Requests', icon: ClipboardList },
      { href: '/approvals', label: 'Approvals', icon: CheckSquare },
    ],
  },
  {
    title: 'Tracking',
    items: [
      { href: '/issued', label: 'Issued Equipment', icon: Truck },
      { href: '/daily-log', label: 'Daily Tool Log', icon: CalendarClock },
      { href: '/reports', label: 'Job Cost Report', icon: FileBarChart },
    ],
  },
  {
    title: 'Maintenance',
    items: [
      { href: '/damage-reports', label: 'Damage Reports', icon: ShieldAlert },
      { href: '/damage-approvals', label: 'Manager Approvals', icon: ShieldCheck },
    ],
  },
  {
    title: 'People',
    items: [
      { href: '/people', label: 'Crew Management', icon: Users },
    ],
  },
  {
    title: 'Support',
    items: [
      { href: '/help', label: 'Help & Guide', icon: HelpCircle },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Wrench size={20} />
          </div>
          <div className="sidebar-logo-text">
            Tool<span>Track</span>
          </div>
        </div>
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {navSections.map((section) => (
          <div key={section.title} className="sidebar-section">
            <div className="sidebar-section-title">{section.title}</div>
            {section.items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  title={item.label}
                >
                  <item.icon size={20} />
                  <span className="sidebar-link-text">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
