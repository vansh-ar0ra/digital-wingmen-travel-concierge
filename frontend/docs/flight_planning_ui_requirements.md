# UI Requirement: Flight Planning & Preference Strategy (Revised)

## 1. Overview

This document outlines the implementation of a strategic "handshake" flow between the User and the Agent before the flight search phase.

**Technical Context:**
*   **Location:** `src/components/trip-studio/`
*   **Parent Component:** `PlanningFlow.tsx`
*   **State Management:** `useSessionStore` (Chat) and `useTripStore` (Trip Data).
*   **Layout:** Implemented within the `TripStudioLayout`.
    *   **Side Panel (Chat):** `ChatInterface.tsx` (Remains on Left).
    *   **Main Canvas (Rich UI):** `PlanningFlow.tsx` (Remains on Right).

---

## 2. Phase 1: The Prompt & Preference Collection

**Trigger:** Active Phase = `flights` (in `PlanningFlow.tsx`).

### A. Side Panel (Chat Interface)
*Component: `ChatInterface.tsx`*

The Agent must pose a structured question. This initiates the strategy selection.

*   **Agent Message:** "I’m setting up your itinerary skeleton. To get the best options, how should we prioritize your dates?"
*   **Interaction:**
    *   Render a custom "System Message" with two interactive options using `AgentEventRenderer.tsx`.
    *   **Option A:** "Strict Dates (I have a reservation/event)"
    *   **Option B:** "Flexible Dates (Find better fares)"
*   **Sync Behavior:**
    *   User selection here **must** update the Main Canvas state immediately.
    *   Conversely, if the user interacts with the Main Canvas (see below), the Chat Interface should reflect that choice (e.g., showing a user message confirming the selection).

### B. Main Canvas (Rich UI - State: "Strategy Selection")
*New Component: `src/components/trip-studio/flight-strategy-panel.tsx`*

While the user considers the question, the Main Canvas displays a clean, interactive form.

*   **Header:** "Trip Preferences"
*   **Component 1: Date Flexibility Toggle**
    *   **UI:** `SegmentedControl` (matches design system).
    *   **State:** Local state in `FlightStrategyPanel`.
    *   **Options:** "Fixed Dates" vs "+/- 3 Days Flexible".
    *   **Action:** Toggling this triggers the same state change as clicking Option A/B in the chat.
*   **Component 2: Pacing Slider**
    *   **UI:** Horizontal slider.
    *   **Labels:** "Relaxed (1 Base)" to "Active (3 Bases)".
*   **Component 3: Manual Override**
    *   **UI:** Button variant="ghost" or link.
    *   **Action:** Bypasses strategy phase -> `FlightSelectionPanel.tsx`.

---

## 3. Phase 2: The Dual-Graph Scheduler (Mocked)

**Trigger:** User selects **"Option B: Flexible Dates"** (via Chat or Toggle).

### Visual Layout
*New Component: `src/components/trip-studio/dual-graph-scheduler.tsx`*

**Layout Behavior:** This component **replaces** the `FlightStrategyPanel` form content entirely.

#### Section 1: Top Controls
*   **Trip Duration Input:**
    *   **UI:** Small number input box with label "Trip Duration (Days)".
    *   **Default Value:** `8` (if `tripData.startDate` and `endDate` are not set).
    *   **Action:** Changing this value updates the `tripDuration` state and recalculates the Return graph offset.

#### Section 2: Outbound Timeline (Top Graph)
*   **Visual:** Rendered using `recharts` (ResponsiveContainer, LineChart).
*   **Data:** Mocked in `src/lib/mock-data.ts`.
*   **Interaction:** `onClick` on active dot sets `temporaryDepartureDate`.

#### Section 3: Return Timeline (Bottom Graph)
*   **Visual:** `LineChart` synchronized with Top Graph.
*   **X-Axis Offset:** Visually offset by `tripDuration`.
*   **Sync Logic:** See Section 4.

#### Section 4: Cost Summary (Footer)
*   **Content:**
    *   **Total:** Sum of selected Outbound + Return prices.
    *   **Action Button:** "Confirm Dates & View Flights" -> Calls `onComplete` prop -> switches `PlanningFlow` to render `FlightSelectionPanel.tsx`.

---

## 4. Interaction Logic (The "Duration Lock")

**State Location:** `FlightStrategyPanel` local state (managed by `PlanningFlow` parent if needed).
**Persistence:** `useTripStore` (only updated on "Confirm").

1.  **Initial State:**
    *   If `tripData.startDate` and `endDate` exist, `initialDuration = diff(endDate, startDate)`.
    *   **Else:** `initialDuration = 8`.
2.  **Scenario A: Change Departure (Top Graph)**
    *   User clicks Top Graph (Day X -> Day Z).
    *   `setDeparture(Day Z)`
    *   `setReturn(Day Z + initialDuration)` (Preserve Duration).
    *   **Visual:** Bottom graph selection updates automatically.
3.  **Scenario B: Change Return (Bottom Graph)**
    *   User clicks Bottom Graph (Day A -> Day B).
    *   `setReturn(Day B)`
    *   `setDuration(Day B - Departure)`.
    *   **Action:** **Update the "Trip Duration" input box** to reflect the new new difference.
4.  **Scenario C: Change Duration Input**
    *   User manually types "10" in the duration box.
    *   `setDuration(10)`.
    *   `setReturn(Departure + 10)`.
    *   **Visual:** Bottom graph selection moves to align with new duration.

---

## 5. Mock Data Structure (Types)

Add to `src/lib/mock-data.ts`:

```typescript
export interface GraphPoint {
    date: string; // "2025-09-25"
    price: number;
    displayDate: string; // "Sep 25"
    isLowPrice?: boolean;
}

export interface FlightStrategyData {
    baseParams: {
        origin: string;
        destination: string;
        initialDeparture: string;
        initialDuration: number;
    };
    outboundGraph: GraphPoint[];
    returnGraph: GraphPoint[];
}

export const FLIGHT_GRAPH_DATA: FlightStrategyData = {
  baseParams: {
    origin: "JFK",
    destination: "ZRH",
    initialDeparture: "2025-09-25",
    initialDuration: 8
  },
  outboundGraph: [
    { date: "2025-09-22", price: 850, displayDate: "Sep 22" },
    { date: "2025-09-23", price: 820, displayDate: "Sep 23" },
    { date: "2025-09-24", price: 600, displayDate: "Sep 24", isLowPrice: true },
    { date: "2025-09-25", price: 750, displayDate: "Sep 25" }, 
    { date: "2025-09-26", price: 900, displayDate: "Sep 26" }
  ],
  returnGraph: [
    { date: "2025-09-30", price: 600, displayDate: "Sep 30" },
    { date: "2025-10-01", price: 650, displayDate: "Oct 01" },
    { date: "2025-10-02", price: 550, displayDate: "Oct 02", isLowPrice: true },
    { date: "2025-10-03", price: 700, displayDate: "Oct 03" },
    { date: "2025-10-04", price: 850, displayDate: "Oct 04" }
  ]
};
```

---

## 6. Acceptance Criteria

1.  **Component Integration:**
    *   `FlightStrategyPanel` is rendered within `PlanningFlow`.
2.  **Syncing:**
    *   Actions in Chat (Option A/B) and Main Canvas (Toggle) are bi-directionally synced.
3.  **UI Transition:**
    *   Selecting "Flexible" completely replaces the preference form with the `DualGraphScheduler`.
4.  **Duration Control:**
    *   Input box defaults to 8 days.
    *   Graphs re-align when duration is manually changed.
    *   Duration updates when return date is manually selected on the graph.
5.  **Mock Data:**
    *   Graphs display data starting around Late September (Sep 25).
