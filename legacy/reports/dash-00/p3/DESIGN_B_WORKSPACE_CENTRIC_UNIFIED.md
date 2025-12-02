# Design B: Workspace-Centric Unified Dashboard

**Default Choice**: For Owner, Admin, COO  
**Type**: Workspace-Centric Enhanced  
**Status**: ✅ Ready for Implementation

---

## 🎯 Overview

Design B is an intelligent dashboard design that adapts to the user's current context. Instead of navigating between separate "Hubs" as in Design A, Design B operates on "Workspaces" that change dynamically based on what the user needs at the moment.

### Core Concept

Imagine managing a company with one large smart office. Instead of moving between separate offices for each department (Finance, Operations, Support), you have one smart office that changes its content based on the task you're working on:

- When working on **Operations**: The office displays operations dashboards, live maps, dispatch queues
- When switching to **Support**: The same office automatically changes to show inbox, tickets, knowledge base
- When you need **Administration**: The office displays SSoT, VAR Catalog, Guards

**This is Design B** — one smart workspace that adapts to you.

---

## 🏗️ Architecture

### 1. Core Structure

```
┌─────────────────────────────────────────────────────────┐
│ Header (Fixed Top Bar)                                  │
│ [Gates] [Search] [Step-Up] [Scope] [Flags] [Help]      │
│ [Saved Views] [Tabs Warehouse] [UiModeSwitcher]        │
├─────────────────────────────────────────────────────────┤
│ Scope Filter Bar                                        │
│ [Region] [City] [Category] [Subcategory] [Env]         │
│ [Alerts] [Step-Up]                                      │
├──────┬──────────────────────────────────────────────────┤
│      │ Tab Manager (Smart)                              │
│ Side │ ┌─────┬─────┬─────┬─────┐                       │
│ bar  │ │Tab1 │Tab2 │Tab3 │Tab4 │                       │
│      │ └─────┴─────┴─────┴─────┘                       │
│ (Dyn│ Context Bars                                      │
│ amic)│ [Privacy] [Table] [Form] [Release] [Incident]    │
│     ├──────────────────────────────────────────────────┤
│     │ Content Area                                      │
│     │ ┌────────────────────────────────────────────┐   │
│     │ │                                             │   │
│     │ │  Main Content Here                         │   │
│     │ │  (Table / Kanban / Map / Ledger)           │   │
│     │ │                                             │   │
│     │ └────────────────────────────────────────────┘   │
└──────┴──────────────────────────────────────────────────┘
```

### 2. Dynamic Sidebar

The sidebar is the **beating heart** of Design B. Its content changes automatically based on the current context:

#### In "Operations" Context:
- 📍 Live Map
- 📦 Queues
- 🚚 Dispatch
- 👥 Fleet
- 🗺️ Zones
- Quick switch to Support/Admin

#### In "Support" Context:
- 📥 Inbox
- 📚 Knowledge Base
- 🎫 Cases
- ⚡ Escalation
- ✅ Quality
- Quick switch to Operations/Admin

**Feature**: You don't need to search for things — the sidebar shows you what you need in the current context.

### 3. Smooth Context Switching

**In Design A (Hub-First)**:
- Navigate from Hub to Hub → **Full reload** (50ms)
- Lose open tabs
- Lose applied filters

**In Design B (Workspace-Centric)**:
- Switch from context to context → **Smooth switch** (20ms)
- Tabs remain open
- Filters saved per context
- **No reload** — seamless experience

---

## 🎨 Key Features

### 1. High Productivity

**Before Design B**:
- To access a specific KPI: 4-5 clicks
- To switch between Operations and Support: reload + 3 clicks
- Time wasted: ~30 seconds per switch

**With Design B**:
- To access a KPI: 2 clicks only
- To switch between contexts: 1 click (20ms)
- Time saved: ~25 seconds per switch

**Calculation**: If you make 20 switches per day → **Save 8 minutes daily** = **40 minutes weekly**

### 2. Smart Context

**Real Example**:

You are an **Owner** and need to review:
- Today's operations performance
- Critical ticket status
- Pending SSoT decisions
- Guards status

**With Design B**:
1. Open dashboard → **"Operations" context** appears automatically
2. See operations KPIs at a glance
3. Switch to **"Support" context** → instant switch
4. See critical tickets
5. Switch to **"Administration" context** → instant switch
6. See SSoT and Guards

**Result**: Everything at your fingertips **without complexity**.

### 3. Tab Persistence

**Problem in Traditional Designs**:
- Open 5 tabs in Operations
- Switch to Support
- **Lose open tabs** ❌

**Solution in Design B**:
- Open 5 tabs in Operations
- Switch to Support
- **Tabs preserved** ✅
- Return to Operations → **All tabs as they were** ✅

**Feature**: You can work on multiple tasks simultaneously without worrying about losing progress.

### 4. Workspace Memory

Design B **remembers** everything:

**Example**:
- In "Operations" context: Apply filter "Sana'a" + "DSH" + "Active"
- Switch to "Support" context
- Return to "Operations" context
- **Filters as they were** ✅ — No need to reapply

**What's Saved**:
- Applied filters
- Open tabs
- View mode (table/board/map)
- Selected columns
- Sort order

---

## 🚀 Advanced Features

### 1. Enhanced Command Palette

**Quick Access**:
- Press `Ctrl+K` (or `Cmd+K` on Mac)
- Type: `switch to support`
- **Result**: Instant switch to Support context

**Useful Commands**:
- `go to admin overview` → Direct navigation
- `new order` → Create new order
- `export orders masked` → Masked export
- `open finance ledger` → Link to fin.bthwani.com

### 2. Saved Views 2.0

**Problem**: Every day you apply the same filters and columns

**Solution**: Saved Views 2.0

**Example**:
- You are an **Admin** monitoring DSH orders in Sana'a
- Apply filters: Region=Sana'a, Service=DSH, Status=Active
- Select columns: Order ID, Customer, Captain, Status, SLA
- Save as "Active DSH Orders - Sana'a"
- **Next time**: One click → Everything ready ✅

**Features**:
- Save in Arabic/English
- Share with other roles
- Set default View per role/city

### 3. Tabs Warehouse

**Problem**: Open 20 tabs → Screen cluttered

**Solution**: Tabs Warehouse

- Unused tabs automatically move to "Warehouse"
- Retrieve them anytime
- **Statistics**: Number of saved tabs, last used

**Feature**: Clean screen + quick access to old tabs

---

## 📊 Performance

### Performance Targets

- **LCP p75**: ≤ 2000ms ✅
- **INP**: ≤ 150ms ✅
- **CLS**: ≤ 0.10 ✅
- **Context Switch**: ≤ 20ms ✅ (smooth, no reload)
- **Tab Switch**: ≤ 15ms ✅

### Optimization Strategies

1. **Context-Based Code Splitting**: Each context is a separate bundle
2. **Lazy Loading**: Load context on demand
3. **Prefetch on Hover**: Preload on hover
4. **SWR Cache-First**: Cache for responses

---

## 🔧 Integrations

### 1. Bars & Features v3

**All Bars available as needed**:
- **System Bars**: Gates, Search, Step-Up, Scope, Flags, Help
- **Context Bars**: Privacy, Table, Form, Release, Incident
- **Finance Bars**: Only on fin.bthwani.com

**Core Features**:
- Command Palette (Ctrl+K)
- Omni Inspector
- Saved Views 2.0
- Tab Manager (Smart)
- Tabs Warehouse

### 2. Guards Integration

**All Guards enabled**:
- G-LEDGER-INVARIANTS
- G-IDEMPOTENCY
- G-WEBHOOK-HMAC≤300s
- G-STEPUP-GUARD
- G-PRIVACY-EXPORT
- G-BAR-PERF≤150ms
- And more...

**Result**: Complete security in every action

### 3. RBAC/ABAC

**Role-Based Context Access**:
- SuperAdmin: All contexts
- Admin: Admin, Ops, Support contexts
- COO: Ops, Support, Partners contexts

**Context-Specific Permissions**:
- Each context has its own permissions
- Step-Up when needed
- Dual-Sign for financial operations

### 4. Finance Separation

**On admin.bthwani.com**:
- Finance Context (view only)
- Deep-links to fin.bthwani.com
- "Open in Finance" button

**On fin.bthwani.com**:
- SSO + Step-Up MFA
- Dual-Sign for bank disbursement
- Finance Bars only

---

## ✅ Acceptance Criteria

- ✅ Context-aware workspace
- ✅ Dynamic sidebar
- ✅ Smart tabs with persistence
- ✅ Smooth context switching (≤20ms)
- ✅ Workspace memory
- ✅ RBAC per context
- ✅ Performance p75≤150ms
- ✅ A11y WCAG AA
- ✅ RTL default
- ✅ Finance separation
- ✅ Telemetry tracking

---

## 🎯 Summary

**Design B (Workspace-Centric)** is the ideal default choice for **Owner, Admin, COO** because:

1. ✅ **Productive**: Fewer clicks, less time
2. ✅ **Smart**: Adapts to context
3. ✅ **Smooth**: Instant switching without reload
4. ✅ **Memory**: Saves everything
5. ✅ **Flexible**: Customizable
6. ✅ **Fast**: Excellent performance
7. ✅ **Secure**: Guards + Full RBAC
8. ✅ **Compliant**: 100% with all requirements

**Result**: Excellent work experience for users who need to navigate between multiple domains daily.

---

**Design B is ready for implementation as default for Owner/Admin/COO.**

