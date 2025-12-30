# Itinerary Workbench PRD (Tailored for Digital Wingmen)

## Document Purpose

This document adapts the **Interactive Itinerary Workbench** concept to the existing **Digital Wingmen** Travel Concierge codebase. All references are mapped to specific components, stores, types, and design patterns already established in the project.

---

## 1. Executive Summary

The goal is to introduce a **"Drag-and-Drop Time Canvas"** within Phase 2 (Dynamic Canvas) — specifically the **Itinerary sub-phase** inside `PlanningFlow`. Unlike the current activity browsing flow, the new system turns the calendar into a reactive scheduler where users "paint" their day with **Locations** (Layer 1) that unlock context-aware **Activities & Meals** (Layer 2).

### Core Concept: "Layered Logic" System

| Layer | Name | Description | Existing Mapping |
|-------|------|-------------|------------------|
| **Layer 1** | Spatio-Temporal Base | Where am I? (Location blocks + Commute connectors) | New enhancement to `CalendarView` backgrounds |
| **Layer 2** | Experience Overlay | What am I doing? (Activities & Meals) | Existing `TripEvent` items, `POIDiscoveryPanel` cards |

---

## 2. Screen Layout Architecture

### Current Layout Mapping

The application already uses a **two-column split-panel** architecture defined in:

```
src/components/trip-studio/layout.tsx → TripStudioLayout
```

| Panel | Current Implementation | New Role |
|-------|------------------------|----------|
| **Left (30%)** | `ChatInterface` component | → **Column A: Context Rail** (persists) |
| **Right (70%)** | `PlanningFlow` component | → Contains **Column B** (Resource Panel) + **Column C** (Chrono-Canvas) |

### Proposed Right Panel Split (Inside `PlanningFlow`)

When `currentPhase === "itinerary"`, the canvas should split into:

| Sub-Column | Width | Purpose | New/Existing |
|------------|-------|---------|--------------|
| **Column B** | ~35% | Resource & Config Panel | New component: `ItineraryConfigurator` |
| **Column C** | ~65% | Chrono-Canvas (Time Grid) | Enhanced `CalendarView` or new `ChronoCanvas` |

### Design System Compliance

All new components **must** adhere to the existing design tokens in:

```
tailwind.config.ts
src/app/globals.css
src/lib/design-tokens.ts
```

| Token Category | Existing Values | Usage |
|----------------|-----------------|-------|
| **Canvas Layers** | `canvas-base`, `canvas-surface`, `canvas-highlight` | Background hierarchy |
| **Brand Colors** | `brand-indigo`, `brand-rose` | Primary accents |
| **Status Colors** | `status-error`, `status-success`, `status-warning` | Validation feedback |
| **Glassmorphism** | `.glass-surface`, `.glass-omnibar` CSS classes | Panel styling |
| **Shadows** | `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-glow` | Elevation |
| **Animations** | `framer-motion` with existing easing | Transitions |

---

## 3. Feature Logic: Two-Layer System

### Layer 1: Spatio-Temporal Base (Locations & Commute)

#### Data Model Extension

Extend the existing `CalendarEvent` type in `src/types/calendar.types.ts`:

```typescript
// New interface for Location blocks
export interface LocationBlock {
  id: string;
  name: string;
  startTime: string;    // ISO time "09:00"
  endTime: string;      // ISO time "16:00"
  color: string;        // Tailwind color class, e.g., "bg-teal-500/30"
  dayId: string;
  locationId: string;   // Reference to POI or city
  type: "location";
}

// New interface for Commute connectors
export interface CommuteBlock {
  id: string;
  startLocationId: string;
  endLocationId: string;
  startTime: string;
  endTime: string;
  duration: number;     // minutes
  mode: "train" | "car" | "cab" | "walk" | "gondola" | "ferry";
  dayId: string;
  type: "commute";
}
```

#### Store Integration

Extend `src/stores/trip-store.ts`:

```typescript
interface TripState {
  // Existing
  itinerary: Record<string, TripEvent[]>;
  tripMetadata: Partial<Trip>;
  
  // New Layer 1 additions
  locationBlocks: Record<string, LocationBlock[]>;  // dayId → LocationBlock[]
  commuteBlocks: Record<string, CommuteBlock[]>;    // dayId → CommuteBlock[]
  
  // New actions
  addLocationBlock: (block: LocationBlock) => void;
  updateLocationBlock: (id: string, dayId: string, updates: Partial<LocationBlock>) => void;
  removeLocationBlock: (id: string, dayId: string) => void;
  addCommuteBlock: (block: CommuteBlock) => void;
  updateCommuteBlock: (id: string, dayId: string, updates: Partial<CommuteBlock>) => void;
}
```

#### Default State

When a user enters the Itinerary phase:
- The entire day (08:00–22:00) defaults to **Base Location** (e.g., the hotel from `selectedHotelsByCity`)
- Visual: Calendar background shows uniform `canvas-surface` color

#### Adding a New Location (The Split)

**User Action**: In Column B → ResourcePanel → Locations Tab → "Add Location"

**UI Flow**:
1. User selects destination (e.g., "Grindelwald Terminal") from `POIDiscoveryPanel` or dropdown
2. User sets time range via time picker OR dragging on ChronoCanvas
3. Calendar background **splits** into colored segments:
   - `08:00–10:00`: Hotel block (`bg-slate-700/30`)
   - `10:00–16:00`: Grindelwald block (`bg-teal-500/30`)
   - `16:00–22:00`: Hotel block (`bg-slate-700/30`)

#### Commute Logic (The Bridge)

**Constraint**: Adjacent location blocks with different `locationId` values **must** have a Commute connector.

**Auto-Detection**: When a new location is added, detect "jumps" between locations:

```typescript
// In ChronoCanvas or ItineraryConfigurator
const detectCommuteGaps = (dayId: string) => {
  const locations = locationBlocks[dayId].sort((a, b) => 
    a.endTime.localeCompare(b.endTime)
  );
  
  const gaps: { from: LocationBlock; to: LocationBlock }[] = [];
  for (let i = 0; i < locations.length - 1; i++) {
    if (locations[i].locationId !== locations[i+1].locationId) {
      gaps.push({ from: locations[i], to: locations[i+1] });
    }
  }
  return gaps;
};
```

**Commute Card UI**: Expand automatically in Column B between location entries:
- **Start Point**: Auto-filled from previous location
- **End Point**: Auto-filled from next location
- **Mode Selector**: Train / Car / Cab (styled as segmented control using existing button patterns)
- **Duration**: Fetched from `DynamicTransit` component or mock data

**Reactive Time Adjustment**: Selecting a mode updates `duration`, which shifts the `startTime` of the next location block:

```typescript
const handleCommuteChange = (commuteId: string, mode: TransitMode, newDuration: number) => {
  updateCommuteBlock(commuteId, dayId, { mode, duration: newDuration });
  
  // Shift subsequent location block
  const commute = commuteBlocks[dayId].find(c => c.id === commuteId);
  if (commute) {
    const newEndTime = addMinutes(commute.startTime, newDuration);
    updateLocationBlock(commute.endLocationId, dayId, { startTime: newEndTime });
  }
};
```

---

### Layer 2: Experience Overlay (Activities & Meals)

#### Existing Infrastructure

The project already has drag-and-drop capabilities:

| Component | Location | Status |
|-----------|----------|--------|
| `DraggableMiniCard` | `src/components/trip-studio/mini-card.tsx` | ✅ Ready |
| `DraggablePOICard` | `src/components/trip-studio/poi-discovery.tsx` | ✅ Ready |
| `EventCard` (draggable) | `src/components/trip-studio/calendar-view.tsx` | ✅ Ready |
| `TimeSlot`, `DroppableCell` | `src/components/trip-studio/calendar-view.tsx` | ✅ Ready |
| `useTripStore` | `src/stores/trip-store.ts` | ✅ Ready |

#### Context-Aware Library (Column B)

**Behavior**: Clicking a location block on the ChronoCanvas filters the Activities/Meals tabs:

```typescript
// In ItineraryConfigurator or POIDiscoveryPanel
const [selectedLocationBlock, setSelectedLocationBlock] = useState<LocationBlock | null>(null);

const filteredPOIs = useMemo(() => {
  if (!selectedLocationBlock) return [];
  return pois.filter(poi => poi.areaId === selectedLocationBlock.locationId);
}, [selectedLocationBlock, pois]);
```

**Empty State**: When no location is selected:
```
"Select a location on the calendar to see available activities."
```

#### Drag & Drop Validation Rules

Extend `DroppableCell` with validation logic:

```typescript
const handleDragEnd = (event: DragEndEvent) => {
  const { active, over } = event;
  if (!over) return;
  
  const droppedItem = active.data.current as POIData | TripEvent;
  const dropTarget = over.data.current as { dayId: string; time: string };
  
  // Get location block at this time
  const locationAtTime = getLocationBlockAtTime(dropTarget.dayId, dropTarget.time);
  
  // Validation
  if (!locationAtTime) {
    showToast({ type: 'error', message: 'Cannot drop on empty time slot' });
    return;
  }
  
  if (droppedItem.areaId && droppedItem.areaId !== locationAtTime.locationId) {
    showToast({ type: 'error', message: `This activity is only available in ${droppedItem.areaName}` });
    return; // Show "No Entry" cursor via CSS
  }
  
  // Valid drop - add to itinerary
  addEvent({
    ...droppedItem,
    dayId: dropTarget.dayId,
    startTime: snapToNearest15(dropTarget.time),
    endTime: calculateEndTime(dropTarget.time, droppedItem.duration),
  });
};
```

**Auto-Snap**: Dropped items snap to nearest 15-minute intervals:

```typescript
const snapToNearest15 = (time: string): string => {
  const [hours, mins] = time.split(':').map(Number);
  const snappedMins = Math.round(mins / 15) * 15;
  return `${hours.toString().padStart(2, '0')}:${(snappedMins % 60).toString().padStart(2, '0')}`;
};
```

#### Visual Coding (Border Colors)

Extend `MiniCardProps` and event rendering with border color logic:

| Category | Type | Border Color | Tailwind Class |
|----------|------|--------------|----------------|
| **Activity** | Adventure | Orange | `border-l-4 border-orange-500` |
| **Activity** | Relaxing | Blue | `border-l-4 border-blue-400` |
| **Meal** | Vegan/Pure Veg | Green | `border-l-4 border-emerald-500` |
| **Meal** | Veg with Egg | Yellow | `border-l-4 border-amber-400` |
| **Meal** | Meat-heavy | Red | `border-l-4 border-red-500` |

Extend existing category system:

```typescript
// In mini-card.tsx or event-card styles
const activityBorderStyles: Record<string, string> = {
  adventure: 'border-l-4 border-orange-500',
  relaxing: 'border-l-4 border-blue-400',
  culture: 'border-l-4 border-purple-400',
};

const mealDietStyles: Record<string, string> = {
  vegan: 'border-l-4 border-emerald-500',
  vegetarian: 'border-l-4 border-amber-400',
  meat: 'border-l-4 border-red-500',
};
```

---

## 4. UI Component Specifications

### Component 1: Day Deck (Trip Overview)

**Location**: Before entering detailed itinerary planner (transition view)

**Current Analog**: The success/pre-trip phases showing trip summary

**New Component**: `DayDeckView`

```typescript
interface DayDeckViewProps {
  days: CalendarDay[];
  onSelectDay: (dayIndex: number) => void;
}
```

**Visual**:
- Vertical stack of glass cards (`glass-surface` class)
- Each card shows: Date | Main City | % Day Booked (progress bar)
- Click performs "Hero Transition" (Framer Motion `layoutId` animation) expanding to full ChronoCanvas

**Implementation Hint**: Use existing `motion.div` patterns from `PlanningFlow` and `destination-card.tsx`

---

### Component 2: ChronoCanvas (Time Grid)

**Location**: Right side of Column C when `currentPhase === "itinerary"`

**Base**: Enhance existing `CalendarView` or create new `ChronoCanvas`

| Feature | Implementation |
|---------|----------------|
| **Time Grid** | Vertical axis 08:00–22:00, existing `HOURS` array |
| **Layer 1 Background** | Render `LocationBlock[]` as absolutely positioned colored `<div>` with opacity |
| **Layer 2 Cards** | Existing `EventCard` with `useDraggable` from `@dnd-kit/core` |
| **Resize Handles** | Add bottom resize handle to each event card |
| **Delete on Hover** | Already implemented in `EventCard` with `Trash` icon |

**Resize Handle Addition**:

```tsx
// In EventCard component
<div 
  className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize 
             bg-transparent hover:bg-brand-indigo/30 transition-colors"
  onPointerDown={() => startResize(event.id)}
/>
```

---

### Component 3: ItineraryConfigurator (Resource Panel)

**Location**: Column B when `currentPhase === "itinerary"`

**New Component**: `ItineraryConfigurator`

**Tab Structure** (using existing tab patterns):

| Tab | Content | Dynamic Visibility |
|-----|---------|-------------------|
| **Locations/Commute** | Linear list: Location → Commute → Location | Always editable |
| **Activities** | Filtered `POIDiscoveryPanel` | "Empty state" if no location selected |
| **Meals** | Filtered restaurant/dining POIs | "Empty state" if no location selected |

**Special Cards**:

| Card | Description | Implementation |
|------|-------------|----------------|
| **"Lucky Me"** | Generic free time wildcard | Always available in Activities tab |
| **"Impromptu"** | Placeholder meal (no reservation) | Always available in Meals tab |

---

## 5. Mockup Scenario Data

Use this data for development and demo:

```typescript
const mockScenario = {
  date: "2025-09-25",
  baseStay: {
    name: "Hotel Interlaken",
    startTime: "08:00",
    endTime: "22:00",
    color: "bg-slate-700/30"
  },
  
  locationBlocks: [
    {
      id: "loc-1",
      name: "Hotel Interlaken",
      startTime: "08:00",
      endTime: "09:00",
      color: "bg-slate-700/30",
      dayId: "2025-09-25",
      locationId: "interlaken-hotel",
      type: "location"
    },
    {
      id: "loc-2", 
      name: "Grindelwald First Top Station",
      startTime: "10:15",
      endTime: "16:00",
      color: "bg-teal-500/30",
      dayId: "2025-09-25",
      locationId: "grindelwald-first",
      type: "location"
    },
    {
      id: "loc-3",
      name: "Hotel Interlaken",
      startTime: "17:15",
      endTime: "22:00",
      color: "bg-slate-700/30",
      dayId: "2025-09-25",
      locationId: "interlaken-hotel",
      type: "location"
    }
  ],
  
  commuteBlocks: [
    {
      id: "commute-1",
      startLocationId: "interlaken-hotel",
      endLocationId: "grindelwald-first",
      startTime: "09:00",
      endTime: "10:15",
      duration: 75,
      mode: "train",
      dayId: "2025-09-25",
      type: "commute",
      pattern: "bg-stripe-gray" // Grey striped pattern for commute
    },
    {
      id: "commute-2",
      startLocationId: "grindelwald-first",
      endLocationId: "interlaken-hotel",
      startTime: "16:00",
      endTime: "17:15",
      duration: 75,
      mode: "train",
      dayId: "2025-09-25",
      type: "commute",
      pattern: "bg-stripe-gray"
    }
  ],
  
  activities: [
    {
      id: "act-1",
      name: "First Cliff Walk",
      category: "adventure",
      areaId: "grindelwald-first",
      startTime: "10:30",
      duration: "1h 30m"
    },
    {
      id: "act-2",
      name: "Berggasthaus First",
      category: "meal",
      diet: "vegetarian",
      areaId: "grindelwald-first",
      startTime: "13:00",
      duration: "1h"
    },
    {
      id: "act-3",
      name: "Trottibike Scooter",
      category: "adventure",
      areaId: "grindelwald-first",
      startTime: "14:30",
      duration: "1h 30m"
    }
  ]
};
```

---

## 6. Developer Acceptance Criteria

### 1. Mutually Exclusive Locations

```typescript
// Validation in addLocationBlock
const addLocationBlock = (block: LocationBlock) => {
  const existingBlocks = locationBlocks[block.dayId] || [];
  const hasOverlap = existingBlocks.some(existing => 
    timeRangesOverlap(existing.startTime, existing.endTime, block.startTime, block.endTime)
  );
  
  if (hasOverlap) {
    throw new Error("Location blocks cannot overlap");
  }
  // ... add block
};
```

### 2. Exhaustive Time Coverage

```typescript
// Validation on phase transition
const validateDayCompleteness = (dayId: string): boolean => {
  const allBlocks = [
    ...locationBlocks[dayId],
    ...commuteBlocks[dayId]
  ].sort((a, b) => a.startTime.localeCompare(b.startTime));
  
  let currentTime = "08:00";
  for (const block of allBlocks) {
    if (block.startTime !== currentTime) {
      // Gap detected - fill with "Free Time" or "Base Location"
      return false;
    }
    currentTime = block.endTime;
  }
  return currentTime === "22:00";
};
```

### 3. Parent-Child Dependency

```typescript
// In removeLocationBlock
const removeLocationBlock = (id: string, dayId: string) => {
  const block = locationBlocks[dayId].find(b => b.id === id);
  if (!block) return;
  
  // Remove all Layer 2 events tied to this location
  const eventsToRemove = itinerary[dayId].filter(e => 
    e.startTime >= block.startTime && 
    e.endTime <= block.endTime
  );
  
  // Either delete events or move to "Unassigned" holding area
  eventsToRemove.forEach(e => removeEvent(e.id, dayId));
  
  // Now remove the location block
  set(state => ({
    locationBlocks: {
      ...state.locationBlocks,
      [dayId]: state.locationBlocks[dayId].filter(b => b.id !== id)
    }
  }));
};
```

### 4. Reactive Commute Updates

```typescript
// When commute mode/duration changes
const updateCommuteMode = (commuteId: string, dayId: string, mode: TransitMode) => {
  const duration = getEstimatedDuration(mode); // From DynamicTransit or mock
  
  updateCommuteBlock(commuteId, dayId, { mode, duration });
  
  // Cascade: shift all subsequent blocks
  const commute = commuteBlocks[dayId].find(c => c.id === commuteId);
  const newEndTime = addMinutes(commute.startTime, duration);
  
  // Find next location block and shift it
  const nextLocation = locationBlocks[dayId].find(l => 
    l.startTime === commute.endTime
  );
  if (nextLocation) {
    const timeDelta = getTimeDelta(commute.endTime, newEndTime);
    shiftBlockAndDescendants(nextLocation.id, dayId, timeDelta);
  }
};
```

---

## 7. Integration Points

### Session Store Sync (`useSessionStore`)

Add canvas interaction messages for Location/Commute actions:

```typescript
// When user adds a location
addCanvasInteractionMessage(
  `I'd like to visit ${locationName} from ${formatTime(startTime)} to ${formatTime(endTime)}`,
  `Great choice! I've added ${locationName} to your itinerary. Let me show you the available activities there.`,
  'itinerary_agent'
);
```

### Agent Activity Logging (`useAgentActivityStore`)

Log Layer 1 operations:

```typescript
addLog({ 
  agent: "itinerary_agent", 
  action: `Added location: ${locationName}`, 
  status: "success" 
});

addLog({ 
  agent: "transit_agent", 
  action: `Calculating commute: ${fromName} → ${toName}`, 
  status: "start" 
});
```

---

## 8. File Structure Proposal

```
src/components/trip-studio/
├── chrono-canvas/
│   ├── index.tsx              # Main ChronoCanvas component
│   ├── location-block.tsx     # Layer 1 location background
│   ├── commute-connector.tsx  # Layer 1 commute visualization
│   ├── time-grid.tsx          # Hour lines and labels
│   └── event-overlay.tsx      # Layer 2 activity cards
│
├── itinerary-configurator/
│   ├── index.tsx              # Main configurator panel
│   ├── locations-tab.tsx      # Location/Commute list view
│   ├── activities-tab.tsx     # Context-aware activity browser
│   ├── meals-tab.tsx          # Context-aware meal browser
│   ├── commute-card.tsx       # Expandable commute editor
│   └── location-picker.tsx    # Add new location modal
│
├── day-deck/
│   ├── index.tsx              # Day overview cards
│   └── day-card.tsx           # Individual day card
```

---

## 9. Design Mockup Reference

| Element | Visual Treatment |
|---------|------------------|
| **Location Block Background** | Semi-transparent color fills (`bg-{color}-500/30`) |
| **Commute Block** | Grey diagonal stripes pattern (CSS `repeating-linear-gradient`) |
| **Activity Card** | Glassmorphism with left border color indicator |
| **Time Labels** | `text-text-tertiary font-mono text-xs` |
| **Drop Zone Active** | `border-2 border-dashed border-brand-indigo bg-brand-indigo/10` |
| **Invalid Drop** | `cursor-not-allowed` + red flash animation |

---

*Document Version: 1.0*  
*Created: December 2024*  
*Status: Approved*
