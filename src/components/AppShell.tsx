'use client';

import { ReactNode, useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { seedIfEmpty } from '@/lib/store';

export default function AppShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    seedIfEmpty();
  }, []);

  // Listen for sidebar collapse via CSS class on the sidebar element
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const sidebar = document.querySelector('.sidebar');
      setSidebarCollapsed(sidebar?.classList.contains('collapsed') ?? false);
    });
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className={`app-main ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {children}
      </main>
    </div>
  );
}
