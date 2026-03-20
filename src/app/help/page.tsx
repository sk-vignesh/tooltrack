'use client';

import { useState } from 'react';
import { 
  LayoutDashboard, Package, DollarSign, Briefcase, ClipboardList, CheckSquare,
  Truck, CalendarClock, Users, Building2, ShieldAlert, ShieldCheck, FileBarChart,
  ChevronRight, ChevronDown, ArrowRight, BookOpen, Workflow, AlertTriangle
} from 'lucide-react';
import Image from 'next/image';

/* ─── Section data ─── */
type Section = {
  id: string; title: string; icon: typeof Package; image: string;
  intro: string; content: React.ReactNode;
};

function StatusBadge({ items }: { items: { label: string; desc: string; color: string }[] }) {
  return (
    <div className="help-status-grid">
      {items.map(s => (
        <div key={s.label} className="help-status-item">
          <span className="help-dot" style={{ background: s.color }} />
          <strong>{s.label}</strong> — {s.desc}
        </div>
      ))}
    </div>
  );
}

function FlowStep({ steps }: { steps: string[] }) {
  return (
    <div className="help-flow">
      {steps.map((s, i) => (
        <span key={i} className="help-flow-step">
          <span className="help-flow-num">{i + 1}</span>
          <span>{s}</span>
          {i < steps.length - 1 && <ArrowRight size={14} className="help-flow-arrow" />}
        </span>
      ))}
    </div>
  );
}

const sections: Section[] = [
  {
    id: 'dashboard', title: 'Dashboard', icon: LayoutDashboard, image: '/help/dashboard.png',
    intro: 'Your command centre — see total inventory, active rentals, pending requests, and rental costs at a glance.',
    content: (
      <>
        <h4>Key Metrics</h4>
        <div className="help-cards-grid">
          <div className="help-info-card"><strong>Total Tools</strong><p>Count of all registered equipment (simple items + assemblies)</p></div>
          <div className="help-info-card"><strong>Active Rentals</strong><p>Equipment currently issued to jobs and not yet returned</p></div>
          <div className="help-info-card"><strong>Pending Requests</strong><p>Equipment requests awaiting supervisor approval</p></div>
          <div className="help-info-card"><strong>Total Rental Cost</strong><p>Aggregate cost of all active and completed rentals</p></div>
        </div>
        <h4>Sections</h4>
        <ul>
          <li><strong>Top Jobs by Tool Cost</strong> — Bar chart ranking jobs by cumulative rental spend</li>
          <li><strong>Recent Activity</strong> — Live feed of latest requests, approvals, and issuances</li>
        </ul>
        <h4>Quick Actions</h4>
        <ul>
          <li><strong>New Equipment Request</strong> — Jump to request creation</li>
          <li><strong>Manage Inventory</strong> — Go to Master Items</li>
          <li><strong>Review Approvals</strong> — See pending items (badge shows count)</li>
        </ul>
      </>
    ),
  },
  {
    id: 'items', title: 'Master Items & Assemblies', icon: Package, image: '/help/items.png',
    intro: 'Every tool, component, and pre-built kit in your fleet. Supports both simple items and complex assemblies.',
    content: (
      <>
        <h4>Equipment Categories</h4>
        <div className="help-cards-grid">
          <div className="help-info-card"><strong>Hydraulic Torque Wrenches</strong><p>Low-clearance (XLCT), square drive (Avanti), digital (DST)</p></div>
          <div className="help-info-card"><strong>Hydraulic Tensioners</strong><p>Bolt tensioners for M30–M56 studs, multi-stud systems</p></div>
          <div className="help-info-card"><strong>Hydraulic Pumps</strong><p>Air-driven and electric pumps that power tools</p></div>
          <div className="help-info-card"><strong>Accessories</strong><p>High-pressure hose assemblies (10m, 20m)</p></div>
        </div>

        <h4>Simple Items vs. Assemblies</h4>
        <div className="help-callout">
          <AlertTriangle size={18} />
          <div><strong>Assemblies</strong> are pre-configured kits combining multiple tools into a single rentable package. Example: &ldquo;Refinery Bolting Kit — M36&rdquo; contains 2× DST-4 wrenches + 1× electric pump + 4× 10m hoses.</div>
        </div>
        <p><strong>Why assemblies matter:</strong> Clients request &ldquo;complete bolting solutions&rdquo; for a bolt size. Instead of picking 7–8 items individually, the dispatcher issues one assembly containing everything.</p>

        <h4>Item Statuses</h4>
        <StatusBadge items={[
          { label: 'Available', desc: 'In warehouse, ready to rent', color: '#00d68f' },
          { label: 'On Rent', desc: 'Currently issued to a job', color: '#f5a623' },
          { label: 'Under Maintenance', desc: 'In repair shop or being calibrated', color: '#ff6b6b' },
          { label: 'Retired', desc: 'Decommissioned, no longer available', color: '#8f9bb3' },
        ]} />
      </>
    ),
  },
  {
    id: 'rates', title: 'Rental Rates', icon: DollarSign, image: '/help/rates.png',
    intro: 'Define how much you charge per tool, per time period. Rates feed into automatic cost calculations across the system.',
    content: (
      <>
        <h4>Tiered Pricing Structure</h4>
        <div className="help-cards-grid">
          <div className="help-info-card"><strong>Daily Rate</strong><p>Short jobs, emergency callouts, single-day turnarounds</p></div>
          <div className="help-info-card"><strong>Weekly Rate</strong><p>Typical shutdown work spanning 5–7 days</p></div>
          <div className="help-info-card"><strong>Monthly Rate</strong><p>Extended projects like platform turnarounds</p></div>
        </div>
        <h4>How Rates Connect</h4>
        <ul>
          <li>Each item has one active rental rate linked by item ID</li>
          <li>Rates are used to calculate costs on <strong>Issued Equipment</strong> and <strong>Job Cost Reports</strong></li>
          <li>Edit any rate inline by clicking the edit icon</li>
        </ul>
      </>
    ),
  },
  {
    id: 'jobs', title: 'Jobs Management', icon: Briefcase, image: '/help/jobs.png',
    intro: 'A Job represents a client contract — the project where your equipment will be deployed. Everything rolls up to a Job.',
    content: (
      <>
        <h4>Job Statuses</h4>
        <StatusBadge items={[
          { label: 'Planned', desc: 'Contract awarded, not yet mobilised', color: '#598bff' },
          { label: 'Active', desc: 'Work in progress — equipment can be requested', color: '#00d68f' },
          { label: 'Completed', desc: 'All equipment returned, job closed out', color: '#8f9bb3' },
          { label: 'On Hold', desc: 'Paused due to client decision or other factors', color: '#f5a623' },
        ]} />
        <h4>How Jobs Connect to Everything</h4>
        <FlowStep steps={['Job', 'Equipment Requests', 'Approvals', 'Issued Equipment', 'Daily Logs']} />
        <p className="help-muted">A Job is the central entity. Requests, issuances, daily logs, damage reports, sites, and costs all roll up to a Job.</p>
      </>
    ),
  },
  {
    id: 'requests', title: 'Equipment Requests', icon: ClipboardList, image: '/help/requests.png',
    intro: 'When a job needs tools, field supervisors submit Equipment Requests specifying what tools, quantities, and justification.',
    content: (
      <>
        <h4>Business Scenario</h4>
        <p><strong>Day 1 of a turnaround:</strong> The lead supervisor needs 2× heavy-duty XLCT-8 wrenches for the CDU column flanges. He opens ToolTrack, selects the job, adds the items, writes a justification, and submits. Status changes to <strong>Pending</strong>.</p>
        <h4>Request Statuses</h4>
        <StatusBadge items={[
          { label: 'Pending', desc: 'Submitted, awaiting review', color: '#f5a623' },
          { label: 'Approved', desc: 'Authorised — dispatcher can issue equipment', color: '#00d68f' },
          { label: 'Rejected', desc: 'Denied — requester is notified with reason', color: '#ff6b6b' },
          { label: 'Partially Approved', desc: 'Some items approved, others denied', color: '#598bff' },
        ]} />
      </>
    ),
  },
  {
    id: 'approvals', title: 'Approval Workflow', icon: CheckSquare, image: '/help/approvals.png',
    intro: 'Supervisors review pending requests, see estimated costs, and can approve, reject, or directly issue equipment.',
    content: (
      <>
        <h4>Business Scenario</h4>
        <p>The supervisor opens the Approvals page, reviews the request details (who, what job, which tools, estimated cost), and decides:</p>
        <div className="help-cards-grid">
          <div className="help-info-card" style={{ borderLeft: '3px solid #00d68f' }}><strong>Approve</strong><p>Request moves forward — dispatcher can now issue equipment</p></div>
          <div className="help-info-card" style={{ borderLeft: '3px solid #ff6b6b' }}><strong>Reject</strong><p>Denied with reason (e.g., &ldquo;Use tools already on site&rdquo;)</p></div>
          <div className="help-info-card" style={{ borderLeft: '3px solid #598bff' }}><strong>Issue Directly</strong><p>Approve and issue in one step — creates IssuedEquipment records</p></div>
        </div>
        <h4>Estimated Cost Preview</h4>
        <p>Before approving, the system calculates: <code>items × daily rate × requested duration</code>. This helps managers make informed budgeting decisions.</p>
      </>
    ),
  },
  {
    id: 'issued', title: 'Issued Equipment', icon: Truck, image: '/help/issued.png',
    intro: 'Once approved, equipment is formally issued to a job. Track quantities, daily rates, expected return dates, and total costs.',
    content: (
      <>
        <h4>What Gets Tracked</h4>
        <ul>
          <li><strong>Request link</strong> — ties back to the original request</li>
          <li><strong>Item, quantity, daily rate</strong> — locked in at issuance</li>
          <li><strong>Issued date / expected return</strong> — for overdue tracking</li>
          <li><strong>Total cost</strong> — calculated as qty × rate × days</li>
        </ul>
        <h4>Issued Statuses</h4>
        <StatusBadge items={[
          { label: 'Issued', desc: 'Currently with the job crew', color: '#598bff' },
          { label: 'Returned', desc: 'Back in warehouse, actual return date recorded', color: '#00d68f' },
          { label: 'Overdue', desc: 'Past expected return date', color: '#ff6b6b' },
        ]} />
        <h4>Returning Equipment</h4>
        <p>Click <strong>Return</strong> to record actual return date, calculate final cost, and update item status back to Available.</p>
      </>
    ),
  },
  {
    id: 'daily-log', title: 'Daily Tool Log', icon: CalendarClock, image: '/help/dailylog.png',
    intro: 'Track who has which tool every single day — the field-level accountability layer for safety and compliance.',
    content: (
      <>
        <h4>Business Scenario</h4>
        <p>On a large turnaround with 50+ tools, you need to know: which technician has which wrench, did they return it at end of shift, and which site unit was it used at?</p>
        <h4>How to Use</h4>
        <FlowStep steps={['Select date', 'Log Checkout (person + tool + unit)', 'Log Return (end of shift)', 'View summary']} />
        <h4>Why This Matters</h4>
        <div className="help-cards-grid">
          <div className="help-info-card"><strong>Accountability</strong><p>Know who had each tool if damaged or lost</p></div>
          <div className="help-info-card"><strong>Utilisation</strong><p>Identify tools checked out but sitting idle</p></div>
          <div className="help-info-card"><strong>Compliance</strong><p>Many clients require daily tracking for audit</p></div>
        </div>
      </>
    ),
  },
  {
    id: 'people', title: 'Crew Management', icon: Users, image: '/help/people.png',
    intro: 'Manage the workforce — bolting technicians, supervisors, engineers, and inspectors who operate your equipment.',
    content: (
      <>
        <h4>Roles</h4>
        <StatusBadge items={[
          { label: 'Bolting Technician', desc: 'Operates torque wrenches and tensioners in the field', color: '#598bff' },
          { label: 'Supervisor', desc: 'Oversees bolting crews, approves requests', color: '#00d68f' },
          { label: 'Engineer', desc: 'Technical support, joint integrity calculations', color: '#f5a623' },
          { label: 'Inspector', desc: 'Quality checks, verifies torque values', color: '#ff6b6b' },
        ]} />
        <h4>Where People Are Referenced</h4>
        <ul>
          <li><strong>Equipment Requests</strong> — who requested</li>
          <li><strong>Daily Tool Log</strong> — checkout/return tracking</li>
          <li><strong>Damage Reports</strong> — who reported, who assessed</li>
          <li><strong>Manager Approvals</strong> — who approved</li>
        </ul>
      </>
    ),
  },
  {
    id: 'sites', title: 'Customer Sites', icon: Building2, image: '/help/sites.png',
    intro: "Model the real-world layout of your client's facility — from the site down to individual process units and their bolt specifications.",
    content: (
      <>
        <h4>Three-Level Hierarchy</h4>
        <div className="help-hierarchy">
          <div className="help-hier-level l1"><span>📍</span> <strong>Customer Site</strong> <span className="help-muted">e.g., Jubail Refinery Complex</span></div>
          <div className="help-hier-level l2"><span>🏭</span> <strong>Area</strong> <span className="help-muted">e.g., Crude Distillation</span></div>
          <div className="help-hier-level l3"><span>⚙️</span> <strong>Unit</strong> <span className="help-muted">e.g., CDU-1 Atmospheric Column</span></div>
        </div>
        <h4>Unit Engineering Data</h4>
        <ul>
          <li><strong>Valve Count</strong> — number of valves in the unit</li>
          <li><strong>Flange Count</strong> — flanged connections needing bolting</li>
          <li><strong>Bolt Spec</strong> — stud material and size (e.g., M36 B7/2H)</li>
          <li><strong>Pressure Rating</strong> — ANSI class (e.g., 300#)</li>
          <li><strong>Pipeline Count</strong> — pipeline sections in the unit</li>
        </ul>
        <h4>Why This Matters</h4>
        <p>Bolt spec determines which wrench/tensioner to send. Valve and flange counts drive work planning and tool quantities. Daily logs record which unit each tool was used at.</p>
      </>
    ),
  },
  {
    id: 'damage', title: 'Damage Reports', icon: ShieldAlert, image: '/help/damage.png',
    intro: 'When equipment returns damaged, manage the complete assessment and disposition workflow — from report to repair or scrap.',
    content: (
      <>
        <h4>Workflow</h4>
        <FlowStep steps={['Technician reports', 'Engineer assesses', 'Manager approves', 'Repair or scrap']} />
        <h4>Severity Levels</h4>
        <StatusBadge items={[
          { label: 'Minor', desc: 'Cosmetic damage, small leaks — repair in-house', color: '#f5a623' },
          { label: 'Major', desc: 'Functional impairment — send to repair shop', color: '#ff6b6b' },
          { label: 'Critical', desc: 'Structural failure, safety risk — scrap or retain for parts', color: '#ff3d71' },
        ]} />
        <h4>Disposition Options</h4>
        <div className="help-cards-grid">
          <div className="help-info-card" style={{ borderLeft: '3px solid #00d68f' }}><strong>Repair</strong><p>Can be restored to working condition at reasonable cost</p></div>
          <div className="help-info-card" style={{ borderLeft: '3px solid #ff6b6b' }}><strong>Scrap</strong><p>Repair cost exceeds replacement value — sell as scrap</p></div>
          <div className="help-info-card" style={{ borderLeft: '3px solid #598bff' }}><strong>Retain for Parts</strong><p>Non-functional as whole but has salvageable components</p></div>
        </div>
      </>
    ),
  },
  {
    id: 'manager-approvals', title: 'Manager Approvals', icon: ShieldCheck, image: '/help/manager_approvals.png',
    intro: 'A dedicated interface for managers to review damage reports and approve repair, scrap, or retention decisions.',
    content: (
      <>
        <h4>Why Separate Manager Approval?</h4>
        <p>Scrapping a $15,000 tensioner or spending $8,500 on repairs are significant financial decisions. The workflow ensures separation of duties:</p>
        <FlowStep steps={['Technician reports', 'Engineer recommends', 'Manager decides']} />
        <h4>Decision Options</h4>
        <div className="help-cards-grid">
          <div className="help-info-card"><strong>Approve</strong><p>Proceed with the recommended disposition</p></div>
          <div className="help-info-card"><strong>Reject</strong><p>Send back for re-assessment</p></div>
          <div className="help-info-card"><strong>Request Info</strong><p>Ask for additional details before deciding</p></div>
        </div>
        <h4>Financial Context</h4>
        <p>Managers see estimated repair cost, scrap value, and net cost to make informed decisions.</p>
      </>
    ),
  },
  {
    id: 'reports', title: 'Job Cost Report', icon: FileBarChart, image: '/help/reports.png',
    intro: 'Aggregate financial view showing total rental costs per job — feeds into client invoicing and project P&L.',
    content: (
      <>
        <h4>What The Report Shows</h4>
        <ul>
          <li><strong>Job name and client</strong></li>
          <li><strong>All issued equipment</strong> — items, quantities, daily rates, total costs</li>
          <li><strong>Total job cost</strong> — sum of all rental costs</li>
        </ul>
        <h4>Business Questions Answered</h4>
        <div className="help-cards-grid">
          <div className="help-info-card"><strong>&ldquo;How much did the Jubail job cost?&rdquo;</strong><p>See total rental spend per job</p></div>
          <div className="help-info-card"><strong>&ldquo;What&rsquo;s our most expensive job?&rdquo;</strong><p>Compare costs across active jobs</p></div>
          <div className="help-info-card"><strong>&ldquo;Which tools cost the most?&rdquo;</strong><p>Drill into individual equipment costs</p></div>
        </div>
      </>
    ),
  },
];

/* ─── Component ─── */
export default function HelpPage() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [expandedToc, setExpandedToc] = useState(true);

  const current = sections.find(s => s.id === activeSection) ?? sections[0];

  return (
    <div className="help-page">
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1><BookOpen size={28} style={{ verticalAlign: 'middle', marginRight: 10 }} />Help &amp; Guide</h1>
          <p className="text-muted">Learn how to use every module in ToolTrack — business scenarios, workflows, and best practices.</p>
        </div>
      </div>

      <div className="help-layout">
        {/* ── TOC Sidebar ── */}
        <div className="help-toc">
          <button className="help-toc-toggle" onClick={() => setExpandedToc(!expandedToc)}>
            <span style={{ fontWeight: 600 }}>Sections</span>
            {expandedToc ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {expandedToc && (
            <ul className="help-toc-list">
              {sections.map(s => (
                <li key={s.id}>
                  <button
                    className={`help-toc-item ${activeSection === s.id ? 'active' : ''}`}
                    onClick={() => setActiveSection(s.id)}
                  >
                    <s.icon size={16} />
                    <span>{s.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* ── End-to-End Workflow ── */}
          <div className="help-workflow-card">
            <h4><Workflow size={16} /> End-to-End Flow</h4>
            <div className="help-workflow-phases">
              <div className="help-phase"><span className="help-phase-num">1</span><strong>Setup</strong><br />Items → Rates → People → Jobs → Sites</div>
              <div className="help-phase"><span className="help-phase-num">2</span><strong>Mobilise</strong><br />Request → Approve → Issue</div>
              <div className="help-phase"><span className="help-phase-num">3</span><strong>Operate</strong><br />Daily Checkout → Return → Track</div>
              <div className="help-phase"><span className="help-phase-num">4</span><strong>Incidents</strong><br />Report Damage → Assess → Approve</div>
              <div className="help-phase"><span className="help-phase-num">5</span><strong>Close Out</strong><br />Return All → Cost Report → Complete</div>
            </div>
          </div>
        </div>

        {/* ── Content Area ── */}
        <div className="help-content">
          <div className="help-section-header">
            <current.icon size={24} />
            <h2>{current.title}</h2>
          </div>
          <p className="help-section-intro">{current.intro}</p>

          <div className="help-screenshot">
            <Image
              src={current.image}
              alt={current.title}
              width={1200}
              height={675}
              style={{ width: '100%', height: 'auto', borderRadius: 8 }}
              priority
            />
          </div>

          <div className="help-section-body">
            {current.content}
          </div>

          {/* Navigation */}
          <div className="help-nav-buttons">
            {sections.findIndex(s => s.id === activeSection) > 0 && (
              <button className="btn btn-ghost" onClick={() => {
                const idx = sections.findIndex(s => s.id === activeSection);
                setActiveSection(sections[idx - 1].id);
                window.scrollTo(0, 0);
              }}>
                ← {sections[sections.findIndex(s => s.id === activeSection) - 1].title}
              </button>
            )}
            <div style={{ flex: 1 }} />
            {sections.findIndex(s => s.id === activeSection) < sections.length - 1 && (
              <button className="btn btn-primary" onClick={() => {
                const idx = sections.findIndex(s => s.id === activeSection);
                setActiveSection(sections[idx + 1].id);
                window.scrollTo(0, 0);
              }}>
                {sections[sections.findIndex(s => s.id === activeSection) + 1].title} →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
