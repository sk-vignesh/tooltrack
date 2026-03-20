# ToolTrack — User Guide
### Equipment Rental Inventory Management System

---

## Table of Contents

1. [Overview & Dashboard](#1-overview--dashboard)
2. [Master Items & Assemblies](#2-master-items--assemblies)
3. [Rental Rates](#3-rental-rates)
4. [Jobs Management](#4-jobs-management)
5. [Equipment Request Lifecycle](#5-equipment-request-lifecycle)
6. [Approval Workflow](#6-approval-workflow)
7. [Issued Equipment Tracking](#7-issued-equipment-tracking)
8. [Daily Tool Log](#8-daily-tool-log)
9. [Crew Management (People)](#9-crew-management-people)
10. [Customer Site Hierarchy](#10-customer-site-hierarchy)
11. [Damage Reporting & Assessment](#11-damage-reporting--assessment)
12. [Manager Approvals (Damage Workflow)](#12-manager-approvals-damage-workflow)
13. [Job Cost Report](#13-job-cost-report)
14. [End-to-End Workflow Summary](#14-end-to-end-workflow-summary)

---

## 1. Overview & Dashboard

The Dashboard is your command centre. It provides an at-a-glance view of your entire rental operation.

![Dashboard](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_dashboard_1774033187397.png)

### What you see

| Card | Meaning |
|---|---|
| **Total Tools in Inventory** | Count of all master items (simple + assemblies) registered in the system |
| **Active Rentals** | Equipment currently issued to jobs and not yet returned |
| **Pending Requests** | Equipment requests awaiting supervisor approval |
| **Total Rental Cost** | Aggregate cost of all active and completed rentals |

### Key Sections

- **Top Jobs by Tool Cost** — Horizontal bar chart ranking jobs by cumulative rental spend. Helps identify the most expensive contracts at a glance.
- **Recent Activity** — Live feed of the latest equipment requests, approvals, and issuances across all jobs. Each entry shows who requested, which job, and when.

### Quick Actions (bottom bar)

| Button | Action |
|---|---|
| **New Equipment Request** | Jump directly to the request creation form |
| **Manage Inventory** | Navigate to the Master Items page |
| **Review Approvals** | View pending requests & damage reports needing action (badge shows count) |

---

## 2. Master Items & Assemblies

The heart of your inventory — every tool, component, and pre-built kit lives here.

![Master Items](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_items_1774033193636.png)

### Business Scenario

Your company rents out **industrial bolting and tensioning equipment** to oil & gas, petrochemical, and offshore clients. You maintain a fleet of:

- **Hydraulic Torque Wrenches** — Low-clearance (XLCT series), square drive (Avanti series), digital (DST series)
- **Hydraulic Tensioners** — Bolt tensioners for M30 through M56 studs, multi-stud systems
- **Hydraulic Pumps** — Air-driven and electric pumps that power the wrenches and tensioners
- **Accessories** — High-pressure hose assemblies (10m, 20m lengths)
- **Calibration Equipment** — Portable torque wrench calibration testers

### Simple Items vs. Assemblies

> [!IMPORTANT]
> **Assemblies** are pre-configured kits that combine multiple tools into a single rentable package.

| Type | Example | Description |
|---|---|---|
| **Simple Item** | DST-4 Torque Wrench | A single piece of equipment with its own serial number, quantity, and rental rate |
| **Assembly** | Refinery Bolting Kit — M36 | Packages 2× DST-4 wrenches + 1× electric pump + 4× 10m hoses into one rentable unit |

**Why assemblies matter:** Clients often request a "complete bolting solution" for a specific bolt size. Instead of individually selecting 7–8 items, the dispatcher can issue a single assembly that contains everything the crew needs.

### How to use

- **Search & Filter** — Use the search bar or category filter to find specific equipment
- **Add New Item** — Click **+ Add Item** to register new equipment
- **View Details** — Click the eye icon on any item to see full specifications, current status, and (for assemblies) the component breakdown
- **Track Quantity** — Each item shows `quantityInStock`, which represents how many units you own. A wrench model with `qty: 4` means you have 4 physical units available

### Item Statuses

| Status | Meaning |
|---|---|
| **Available** | In warehouse, ready to rent |
| **On Rent** | Currently issued to a job |
| **Under Maintenance** | In repair shop or undergoing calibration |
| **Retired** | Decommissioned, no longer available |

---

## 3. Rental Rates

Define how much you charge per tool, per time period.

![Rental Rates](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_rates_1774033262617.png)

### Business Scenario

Each item in your fleet has a **tiered rental rate** structure:

| Tier | Use Case |
|---|---|
| **Daily Rate** | Short jobs, emergency callouts, or single-day turnarounds |
| **Weekly Rate** | Typical shutdown work spanning 5–7 days |
| **Monthly Rate** | Extended projects like platform turnarounds or commissioning jobs |

### Example Rates

| Equipment | Daily | Weekly | Monthly |
|---|---|---|---|
| XLCT-1 Low Clearance Wrench | $150 | $900 | $3,200 |
| DST-4 Digital Wrench | $220 | $1,320 | $4,600 |
| HTS-M42 Bolt Tensioner | $230 | $1,380 | $4,800 |
| Multi-Stud Tensioner MST-4 | $450 | $2,700 | $9,500 |
| 10m HP Hose Assembly | $35 | $200 | $650 |

### How to use

- Rates are linked to items by `itemId` — each item can have one active rate
- Edit any rate inline by clicking the edit icon
- The currency is configurable (default: USD)
- Rates feed into automatic cost calculations on the **Issued Equipment** and **Job Cost Report** pages

---

## 4. Jobs Management

A **Job** represents a client contract — the project where your equipment will be deployed.

![Jobs](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_jobs_1774033196753.png)

### Business Scenario

Your company works for major oil & gas operators. Each job tracks:

| Field | Example |
|---|---|
| **Job Number** | JOB-2024-001 |
| **Name** | Refinery Expansion – Jubail Phase III |
| **Client** | Saudi Aramco |
| **Location** | Jubail Industrial City, Saudi Arabia |
| **Duration** | March 2024 – September 2024 |
| **Description** | Turnaround bolting and tensioning for CDU and FCC units |

### Job Statuses

| Status | What it means |
|---|---|
| **Planned** | Contract awarded, not yet mobilised |
| **Active** | Work in progress — equipment can be requested and issued |
| **Completed** | All equipment returned, job closed out |
| **On Hold** | Paused due to client decision, weather, or other factors |

### How jobs connect to everything

```mermaid
graph LR
    J[Job] --> R[Equipment Requests]
    R --> A[Approvals]
    A --> I[Issued Equipment]
    I --> D[Daily Tool Log]
    I --> DMG[Damage Reports]
    J --> S[Customer Sites]
    J --> RPT[Job Cost Report]
```

A Job is the central entity. Every request, issuance, daily log, damage report, and cost rolls up to a Job.

---

## 5. Equipment Request Lifecycle

When a job needs tools, a **field supervisor or engineer submits an Equipment Request**.

![Equipment Requests](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_requests_1774033209957.png)

### Business Scenario

**Day 1 of a refinery turnaround:** The lead bolting supervisor needs 2× heavy-duty XLCT-8 wrenches for the CDU column flanges. He opens ToolTrack and creates an equipment request:

- **Selects the job** (Refinery Expansion – Jubail)
- **Adds line items** — XLCT-8, quantity 2
- **Sets the needed-by date** — 2024-03-10
- **Writes a justification** — "CDU flange bolting — heavy duty wrenches needed for 1-1/4" studs"
- **Submits** — Status changes to **Pending**

### Request Fields

| Field | Purpose |
|---|---|
| **Job** | Which project this equipment is for |
| **Requested By** | Who is asking (links to the People module) |
| **Items** | What tools are needed, with quantities |
| **Needed By** | Deadline — when the tools must arrive on site |
| **Justification** | Why these specific tools are needed (for the approver's context) |

### Request Statuses

| Status | Meaning |
|---|---|
| **Pending** | Submitted, awaiting review |
| **Approved** | Authorised — dispatcher can now issue the equipment |
| **Rejected** | Denied — requester is notified with reason |
| **Partially Approved** | Some items approved, others denied |

---

## 6. Approval Workflow

Supervisors or managers review and act on pending equipment requests.

![Approvals](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_approvals_1774033213222.png)

### Business Scenario

**Sarah Thompson** (Quality & Compliance Supervisor) reviews all incoming requests. She:

1. Opens the **Approvals** page — sees 2 pending requests
2. Clicks on a request to see full details: who requested, which job, what tools, estimated cost
3. She can:
   - **Approve** — the request moves forward to issuance
   - **Reject** — with a reason (e.g., "Use the tools already on site")
   - **Issue directly** — approve and issue in one step (creates an IssuedEquipment record)

### Estimated Cost Preview

Before approving, the system calculates the **estimated rental cost** based on:
- The number of items × daily rate × requested duration
- This helps managers make informed budgeting decisions

### Actions Available

| Action | Result |
|---|---|
| **Approve** | Records `approvedBy`, `approvalDate`, sets status to Approved |
| **Reject** | Records rejection reason, sets status to Rejected |
| **Issue** | Approves and immediately creates issued equipment records |

---

## 7. Issued Equipment Tracking

Once approved, equipment is formally **issued** to a job.

![Issued Equipment](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_issued_1774033216440.png)

### Business Scenario

The tool crib dispatcher processes the approved request:
- Picks the tools from inventory
- Records them as **Issued** in ToolTrack
- Sets the **expected return date** (e.g., 30 days from issuance)
- The daily rate is locked in at the time of issuance

### What gets tracked

| Field | Example |
|---|---|
| **Request ID** | Links back to the original request |
| **Item** | XLCT-8 Low Clearance Wrench |
| **Job** | Refinery Expansion – Jubail |
| **Quantity** | 2 |
| **Issued Date** | 2024-03-10 |
| **Expected Return** | 2024-04-10 |
| **Daily Rate** | $250 |
| **Total Cost** | $15,500 (calculated: qty × rate × days) |

### Issued Statuses

| Status | Meaning |
|---|---|
| **Issued** | Currently with the job crew |
| **Returned** | Received back in warehouse, actual return date recorded |
| **Overdue** | Past expected return date and not yet returned |

### Returning Equipment

When tools come back from site, click **Return** to:
- Record the actual return date
- Calculate the final rental cost based on actual days
- Update the item's inventory status back to Available

---

## 8. Daily Tool Log

Track **who has which tool, every single day** — the field-level accountability layer.

![Daily Tool Log](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_dailylog_1774033230767.png)

### Business Scenario

On a large turnaround with 50+ tools on site, you need to know:
- Which technician checked out which wrench this morning
- Did they return it at end of shift?
- Which site unit (e.g., CDU-1 Atmospheric Column) was the tool used at?

**Every day, the tool room operator logs:**

| Time | Action | Person | Tool | Location |
|---|---|---|---|---|
| 06:30 | **Checkout** | Mike O'Brien | DST-4 Wrench | CDU-1 Atmospheric Column |
| 07:00 | **Checkout** | Rajesh Patel | M42 Tensioner | FCC Reactor |
| 17:45 | **Return** | Mike O'Brien | DST-4 Wrench | CDU-1 (completed 12 flanges) |
| 18:00 | **Return** | Rajesh Patel | M42 Tensioner | FCC Reactor (24/48 bolts done) |

### How to use

1. **Select a date** — the calendar defaults to today
2. **Log Checkout** — select the issued equipment, assign a person, pick the site unit, add notes
3. **Log Return** — record the same tool coming back with any notes about work completed
4. The page shows a **summary** for the selected date: total entries, checkouts, and returns

### Why this matters

- **Accountability** — know who had each tool if something is damaged or lost
- **Utilisation tracking** — identify tools that are checked out but sitting idle
- **Safety compliance** — many clients require daily tool tracking logs for audit

---

## 9. Crew Management (People)

Manage the workforce that operates your equipment.

![Crew Management](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_people_1774033259248.png)

### Business Scenario

Your company employs bolting technicians, supervisors, engineers, and inspectors. The People module stores:

| Field | Example |
|---|---|
| **Name** | John McAllister |
| **Role** | Supervisor |
| **Department** | Bolting Operations |
| **Email** | j.mcallister@tooltrack.com |
| **Phone** | +1-713-555-0101 |
| **Status** | Active |

### Roles

| Role | Responsibility |
|---|---|
| **Bolting Technician** | Operates torque wrenches and tensioners in the field |
| **Supervisor** | Oversees bolting crews, approves equipment requests |
| **Engineer** | Technical support, joint integrity calculations |
| **Inspector** | Quality checks, verifies torque values and procedures |
| **Operator** | General equipment operation |

### Where People are referenced

- **Equipment Requests** — `requestedBy` field
- **Daily Tool Log** — `personId` for checkout/return tracking
- **Damage Reports** — `reportedBy` and `assessedBy`
- **Manager Approvals** — `managerId` for approval decisions

---

## 10. Customer Site Hierarchy

Model the real-world physical layout of your client's facility, down to individual process units.

![Customer Sites](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_sites_1774033233541.png)

### Business Scenario

When your crew works at a refinery, they don't just say "I'm at the refinery." They work at a **specific unit within a specific area**. ToolTrack models this three-level hierarchy:

```
📍 Customer Site (e.g., Jubail Refinery Complex)
  └── 🏭 Area (e.g., Crude Distillation)
       └── ⚙️ Unit (e.g., CDU-1 Atmospheric Column)
            └── 🔧 Equipment (e.g., 12" Gate Valve × 8)
```

### Level 1: Customer Sites

Each site is linked to a Job and represents the physical location.

| Site | Type | Location |
|---|---|---|
| Jubail Refinery Complex | Refinery | Jubail Industrial City, Saudi Arabia |
| Thunder Horse Platform | Offshore Platform | Gulf of Mexico, Block GC 822 |

### Level 2: Areas

Areas represent major sections of the facility.

| Area | Type | Examples |
|---|---|---|
| Crude Distillation | Process | CDU columns, heat exchangers |
| Catalytic Cracking | Process | FCC reactor, regenerator, fractionator |
| Utilities | Utilities | Cooling towers, steam boilers |
| Subsea Systems | Subsea | Manifolds, PLET assemblies |

### Level 3: Units (where each unit records critical engineering data)

| Field | Purpose | Example |
|---|---|---|
| **Valve Count** | Number of valves in this unit | 42 |
| **Flange Count** | Number of flanged connections | 68 |
| **Bolt Spec** | Stud material and size | M36 B7/2H |
| **Pressure Rating** | ANSI pressure class | 300# |
| **Pipeline Count** | Number of pipeline sections | 12 |

### Why this matters

- **Work planning** — know how many bolts need torquing before mobilising equipment
- **Tool selection** — the bolt spec tells you exactly which wrench/tensioner size to send
- **Daily Log integration** — when a technician checks out a tool, they record which unit they're working at

---

## 11. Damage Reporting & Assessment

When equipment comes back damaged, ToolTrack manages the complete **damage assessment and disposition workflow**.

![Damage Reports](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_damage_1774033236780.png)

### Business Scenario

**A hydraulic pump motor seizes during operation.** The field technician creates a damage report:

1. **Report filed** — Description: "Air pump motor seized during operation. Excessive vibration. Oil leak from main seal."
2. **Severity assessed** — Major
3. **Technical assessment** — An engineer inspects: "Motor bearings failed due to salt water ingress. Seal replacement and motor rewind required. Pump body intact."
4. **Recommendation made** — Repair (estimated cost: $2,800)
5. **Manager approval** — Supervisor approves: "Proceed with repair at Gulf Coast Hydraulics"
6. **Repair order created** — Sent to shop, expected completion date set

### Severity Levels

| Severity | Criteria | Typical Action |
|---|---|---|
| **Minor** | Cosmetic damage, minor wear, small leaks | Repair in-house |
| **Major** | Functional impairment, needs professional repair | Send to repair shop |
| **Critical** | Structural failure, safety risk, beyond economical repair | Scrap or retain for parts |

### Disposition Recommendations

| Recommendation | When to use |
|---|---|
| **Repair** | Equipment can be restored to working condition at reasonable cost |
| **Scrap** | Repair cost exceeds replacement value — sell as scrap metal |
| **Retain for Parts** | Non-functional as a whole but contains salvageable components for future repairs |

### Damage Report Status Flow

```mermaid
graph LR
    A[Reported] --> B[Assessed]
    B --> C[Pending Approval]
    C -->|Manager Approves| D[Approved]
    C -->|Manager Rejects| E[Rejected]
    D -->|Repair| F[In Repair]
    D -->|Scrap| G[Scrapped]
    D -->|Parts| H[Retained]
    F --> I[Repair Complete]
```

---

## 12. Manager Approvals (Damage Workflow)

A dedicated interface for managers to review and approve damage disposition decisions.

![Manager Approvals](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_manager_approvals_1774033240170.png)

### Business Scenario

**Why separate manager approval?** Scrapping a $15,000 tensioner or spending $8,500 on repairs are significant financial decisions. The workflow ensures:

1. **Field technician** reports damage (cannot approve their own report)
2. **Engineer** assesses and recommends action
3. **Manager** reviews the assessment, estimated costs, and scrap value before approving

### Manager Decision Options

| Action | Effect |
|---|---|
| **Approve** | Proceed with the recommended disposition (repair, scrap, or retain) |
| **Reject** | Send back for re-assessment or alternative recommendation |
| **Request Info** | Ask the engineer for additional details before deciding |

### Financial Context

The manager sees:
- **Estimated repair cost** — what it will cost to fix
- **Scrap value** — what you can recover by selling as scrap
- **Net cost** — repair cost minus scrap value recovery
- This enables informed decisions: "Is it worth spending $8,500 to repair when scrap value is $1,200 and a new unit costs $12,000?"

---

## 13. Job Cost Report

Aggregate financial view showing **total rental costs per job**.

![Job Cost Report](file:///C:/Users/skvig/.gemini/antigravity/brain/ef5c3840-8b55-48f9-b31d-1ed2886d22da/doc_reports_1774033256060.png)

### Business Scenario

At the end of a project (or during monthly reviews), you need to answer:
- "How much rental equipment cost did we incur on the Jubail refinery job?"
- "What is our most expensive active job right now?"
- "Which tools are driving the highest rental costs?"

### What the report shows

For each job:
- **Job name and client**
- **List of all issued equipment** with quantities, daily rates, and total costs
- **Total job cost** — sum of all issued equipment rental costs

This feeds into client invoicing, project P&L, and equipment utilisation analysis.

---

## 14. End-to-End Workflow Summary

Here's how all the modules work together in a real-world scenario:

### Phase 1: Setup

```
1. Register your equipment fleet → Master Items
2. Set rental rates for each item → Rental Rates
3. Add your crew → People
4. Create a new job when a contract is awarded → Jobs
5. Model the client's facility → Customer Sites
```

### Phase 2: Mobilisation

```
6. Field supervisor requests tools → Equipment Requests
7. Manager reviews and approves → Approvals
8. Dispatcher issues equipment → Issued Equipment
```

### Phase 3: Daily Operations

```
9.  Technicians check out tools each morning → Daily Tool Log (Checkout)
10. Technicians return tools each evening → Daily Tool Log (Return)
11. Track which unit each tool was used at → Daily Tool Log + Site Units
```

### Phase 4: Incident Management

```
12. Technician reports damaged equipment → Damage Reports
13. Engineer assesses and recommends → Damage Assessment
14. Manager approves disposition → Manager Approvals
15. Tool sent for repair or scrapped → Repair Orders
```

### Phase 5: Demobilisation & Reporting

```
16. All equipment returned from site → Issued Equipment (Return)
17. Final costs calculated → Job Cost Report
18. Job closed out → Jobs (status → Completed)
```

---

> [!TIP]
> **Getting started quickly:** The system comes pre-seeded with realistic sample data from real-world oil & gas scenarios. Explore the Dashboard, drill into any job, and follow the workflow from request → approval → issuance → daily tracking to understand the full flow.
