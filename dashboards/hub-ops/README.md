# HUB_DASH_OPS - Operations Hub

**Hub Code:** HUB_DASH_OPS  
**Surface:** DASH-OPS  
**Component:** OpsDashboard.tsx  
**Status:** ✅ ACTIVE

---

## 📊 Dashboard Statistics

```
Operations:       1 (backend)
Screens:          18 (CSV) / 13 (SSOT)
Traces:           55
Primary Services: CONTROLPLANE
Note:             Mostly client-side widgets
```

---

## 🎯 Purpose & Functions

### Purpose:
Real-time operational monitoring and coordination

### Key Functions:
1. **Live Operations Overview**
   - Real-time order status
   - Active trips/deliveries
   - Service health indicators
   - Platform metrics

2. **Orders Coordination**
   - Order queue monitoring
   - Assignment status
   - Completion tracking
   - Issue flagging

3. **Fleet Status**
   - Active captains
   - Vehicle availability
   - Zone coverage
   - Fleet performance

4. **Service Health**
   - Service status
   - Response times
   - Error rates
   - System alerts

---

## 📋 Dashboard Tabs

```
1. Live Operations
   - Real-time monitoring
   - Active orders/trips
   
2. Orders Overview
   - Order queue
   - Status tracking
   
3. Fleet Status
   - Captain availability
   - Zone coverage
   
4. Service Health
   - System monitoring
   - Alerts
```

---

## 🔗 Related Services

**Data Sources:**
- DSH (orders, deliveries)
- AMN (trips, rides)
- Fleet data (captains, vehicles)
- System metrics (all services)

**Note:** Most data is aggregated client-side from multiple services

---

## 📁 Files

```
dashboards/hub-ops/
├─ HUB_DASH_OPS_SCREENS_CATALOG.csv (18 screens)
├─ HUB_DASH_OPS_TRACEABILITY.csv (55 traces)
└─ README.md (this file)
```

---

**Status:** ✅ ACTIVE - Operations Hub  
**Type:** Real-time Monitoring  
**Date:** 4 December 2025

