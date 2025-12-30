# Travel Concierge: Backend System Overview

## Document Purpose

This document provides a comprehensive overview of the backend system requirements for the **Digital Wingmen** Travel Concierge application. It is intended for stakeholders who understand software systems at a high level but may not be deeply involved in implementation details.

The analysis is based on a thorough review of:
- Existing frontend code and component architecture
- Mock data structures and hardcoded values
- Static flows and UI assumptions
- Existing documentation files

---

## 1. Purpose of the Backend

### What Role the Backend Plays

The Travel Concierge application is an AI-powered travel planning platform that guides users through a complete travel journey—from initial inspiration to post-trip memories. The backend serves as the **intelligent orchestration layer** that powers this experience.

**Core Responsibilities:**

| Responsibility | Description |
|----------------|-------------|
| **AI Agent Orchestration** | Coordinate multiple specialized AI agents (place, flights, hotels, itinerary, pre-trip, in-trip, post-trip) that handle different aspects of travel planning |
| **Session Management** | Maintain conversation context and user state across the complete travel lifecycle |
| **Data Aggregation** | Integrate with external APIs for real-time flight prices, hotel availability, weather, and activities |
| **Business Logic** | Handle booking workflows, validation rules, pricing calculations, and payment processing |
| **Personalization** | Store and apply user preferences, travel history, and learned behaviors |
| **Real-Time Updates** | Provide live updates for flight status, weather alerts, and trip disruptions |

### Server-Side vs Client-Side Responsibilities

| Server-Side (Backend) | Client-Side (Frontend) |
|-----------------------|------------------------|
| AI/LLM inference and agent logic | UI rendering and animations |
| User authentication and authorization | Local state management (Zustand stores) |
| Database persistence | Drag-and-drop interactions |
| External API integrations | Chat message display |
| Payment processing | Calendar/itinerary visualization |
| Real-time notifications (SSE) | Map interactions (OpenLayers) |
| Search and recommendation algorithms | Form validations (client-side) |
| Booking confirmations and emails | Session caching (localStorage) |

---

## 2. Core Functional Areas

### 2.1 Data Storage and Retrieval

The application requires persistent storage for the following data domains:

#### Trip Data Structure
Based on the existing type definitions, a trip contains:

```
Trip
├── id, title, description
├── startDate, endDate, timezone
├── destination, locations[]
├── days[]
│   ├── dayId, date, displayName
│   ├── events[]
│   │   ├── id, title, category (lodging/flight/food/activity/transit)
│   │   ├── startTime, endTime
│   │   ├── location, rating, price, imageUrl
│   │   ├── bookingReference, confirmationNumber
│   │   └── status (confirmed/pending/cancelled/completed)
│   └── notes
├── travelers[]
├── budget (total, spent, currency)
├── layer1Segments[] (location/commute blocks per day)
├── placedEvents[] (scheduled activities per day)
└── settings (defaultEventDuration, workingHours)
```

#### Reference Data (Static/Semi-Static)
- **Destinations**: Countries, cities, descriptions, highlights, ratings, currencies, timezones
- **Points of Interest**: Activities, restaurants, attractions per city
- **Transportation**: Flight routes, train connections, commute durations
- **Visa Requirements**: Per country for different passport holders
- **Packing Templates**: By destination type and season

#### Dynamic Data
- **Flight Prices**: Real-time pricing with date flexibility
- **Hotel Availability**: Room types, prices, inventory
- **Weather Forecasts**: Current conditions and multi-day forecasts
- **Flight Status**: Real-time departure/arrival updates

---

### 2.2 User-Related Functionality

#### User Authentication and Profiles
Currently, the frontend generates ephemeral user/session IDs:
```typescript
const generateUserId = () => `user_${Date.now().toString(36)}`;
const generateSessionId = () => `session_${Date.now().toString(36)}`;
```

**Required Backend Implementation:**
- User registration and authentication (email/password, OAuth)
- User profile storage (name, email, preferences)
- Session management with proper expiry and refresh
- Multi-device session sync

#### Traveler Profiles
The system supports multiple travelers per trip:
```typescript
travelers: {
    id: string;
    name: string;
    email?: string;
}[]
```

**Backend Should Store:**
- Passport information (number, expiry, issuing country)
- Date of birth
- Frequent flyer numbers
- Dietary preferences
- Accessibility requirements

#### User Preferences (Memory Loop)
The post-trip phase includes preference learning:
> "You swapped the outdoor hike for an indoor museum when weather was harsh. Do you prefer indoor activities when temperature drops below 0°C?"

**Backend Should Track:**
- Activity type preferences (adventure vs. relaxing)
- Weather sensitivity thresholds
- Meal preferences (vegan, vegetarian, meat)
- Accommodation preferences (hotel style, amenities)
- Budget ranges per category
- Trip pacing preferences (relaxed vs. active)

---

### 2.3 Application State Persistence

The frontend currently uses Zustand stores with partial localStorage persistence. The backend should persist:

| State Category | Current Location | Backend Requirement |
|----------------|------------------|---------------------|
| Trip metadata | `trip-store.ts` | Per-user trip database |
| Itinerary events | `trip-store.ts` | Trip events table |
| Layer 1 segments | `trip-store.ts` | Location/commute schedule |
| Placed events | `trip-store.ts` | Activity assignments |
| Chat history | `session-store.ts` | Conversation logs per trip |
| Agent outputs | `session-store.ts` | Structured data from AI |
| Conversation history | `session-store.ts` | Historical conversations |
| Vibe check state | `vibe-check-store.ts` | User preferences from swipe |
| Filter selections | `vibe-check-store.ts` | Search criteria |

---

### 2.4 Multi-Step Workflows

The application consists of six distinct phases, each requiring backend orchestration:

```mermaid
flowchart LR
    A["Phase 1<br>Vibe Check<br>❤️ Inspiration"] --> B["Phase 2<br>Dynamic Canvas<br>🗺️ Planning"]
    B --> C["Phase 3<br>Smart Checkout<br>💳 Booking"]
    C --> D["Phase 4<br>Anxiety Killer<br>🛡️ Pre-Trip"]
    D --> E["Phase 5<br>Co-Pilot<br>🧭 In-Trip"]
    E --> F["Phase 6<br>Memory Loop<br>📸 Post-Trip"]
```

#### Phase 2 Sub-Workflows (Planning)

```mermaid
flowchart TB
    subgraph Planning["Dynamic Canvas"]
        F[Flights] --> H[Hotels]
        H --> I[Itinerary]
        I --> R[Review]
    end
```

**Backend Must Track:**
- Current phase per user/session
- Completed phases and sub-phases
- Draft selections before confirmation
- Progress indicators

---

## 3. API and Data Interaction Requirements

### 3.1 Current API Structure

The existing API client connects to a backend at `http://127.0.0.1:8000`:

**Session Management:**
```
POST /apps/travel_concierge/users/{userId}/sessions/{sessionId}
```

**Message Streaming (SSE):**
```
POST /run_sse
Request: {
    session_id, app_name, user_id,
    new_message: { role: 'user', parts: [{ text: string }] }
}
Response: Server-Sent Events with AgentEvent payloads
```

### 3.2 Required API Endpoints

Based on the frontend data flows, the following endpoints are needed:

#### Destination & Discovery APIs

| Endpoint | Method | Purpose | Currently Mocked |
|----------|--------|---------|------------------|
| `/destinations` | GET | List all destinations with metadata | `DESTINATIONS` constant |
| `/destinations/{id}/cities` | GET | Cities within a destination | `NEARBY_CITIES` constant |
| `/destinations/{id}/weather` | GET | Weather forecast for destination | `WEATHER_BY_DESTINATION` constant |

#### Flight APIs

| Endpoint | Method | Purpose | Currently Mocked |
|----------|--------|---------|------------------|
| `/flights/search` | POST | Search flights by route/dates | `FLIGHTS_BY_DESTINATION` |
| `/flights/{id}` | GET | Flight details | Static flight objects |
| `/flights/price-calendar` | GET | Flexible date pricing | `FLIGHT_GRAPH_DATA` |
| `/flights/{id}/seats` | GET | Available seat map | Not implemented |
| `/flights/{id}/book` | POST | Create flight booking | Not implemented |

#### Hotel APIs

| Endpoint | Method | Purpose | Currently Mocked |
|----------|--------|---------|------------------|
| `/hotels/search` | POST | Search hotels by location/dates | `HOTELS_BY_DESTINATION` |
| `/hotels/{id}` | GET | Hotel details | Static hotel objects |
| `/hotels/{id}/rooms` | GET | Available rooms | `ROOMS` constant |
| `/hotels/{id}/book` | POST | Create hotel booking | Not implemented |

#### Activity APIs

| Endpoint | Method | Purpose | Currently Mocked |
|----------|--------|---------|------------------|
| `/activities/search` | POST | Search activities by location | `ACTIVITIES_BY_DESTINATION` |
| `/activities/{id}` | GET | Activity details | Static objects |
| `/activities/{id}/book` | POST | Book activity | Not implemented |

#### Trip Management APIs

| Endpoint | Method | Purpose | Currently Mocked |
|----------|--------|---------|------------------|
| `/trips` | GET | List user's trips | In-memory store |
| `/trips` | POST | Create new trip | Store action |
| `/trips/{id}` | GET | Get trip details | Store state |
| `/trips/{id}` | PUT | Update trip | Store action |
| `/trips/{id}/itinerary` | GET/PUT | Manage itinerary | Store state |
| `/trips/{id}/export` | GET | Export as JSON | `exportToJSON()` |

#### User & Preference APIs

| Endpoint | Method | Purpose | Currently Mocked |
|----------|--------|---------|------------------|
| `/users/me` | GET | Current user profile | Not implemented |
| `/users/me/preferences` | GET/PUT | User preferences | `vibe-check-store` |
| `/users/me/conversations` | GET | Conversation history | In-memory store |

### 3.3 CRUD Operations Implied by UI

Based on the UI flows, these operations are required:

**Create:**
- New trip from destination selection
- Flight booking
- Hotel booking
- Activity booking
- Itinerary events (via drag-drop)
- Location segments (Layer 1)
- User preferences

**Read:**
- Destination catalog
- Flight search results with prices
- Hotel search results with availability
- Activity recommendations
- Weather forecasts
- Visa requirements
- Packing suggestions

**Update:**
- Trip dates and travelers
- Event times (drag-drop rescheduling)
- Commute modes and durations
- Packing checklist status
- Preference learning responses

**Delete:**
- Itinerary events
- Saved conversations
- Cancelled bookings

### 3.4 Background Processes

The backend should support:

| Process | Trigger | Purpose |
|---------|---------|---------|
| Price monitoring | Scheduled | Track flight/hotel price changes |
| Weather updates | Scheduled | Update forecasts for upcoming trips |
| Flight status | Scheduled | Monitor departure/arrival status |
| Disruption alerts | Event-driven | Notify users of trip disruptions |
| Booking confirmations | Transaction | Send confirmation emails |
| Reminder scheduling | Time-based | Pre-trip reminders |

### 3.5 Business Rules in Backend

**Validation Rules:**
- Flight dates must be in the future
- Return date must be after departure date
- Hotel check-in/check-out within trip dates
- Activity times within location segment bounds
- Traveler count matches booking requirements
- Passport validity (6+ months beyond travel)

**Pricing Rules:**
- Dynamic pricing for flexible date searches
- Room occupancy surcharges
- Child/infant pricing
- Currency conversion
- Tax calculations

**Conflict Detection:**
- Overlapping location blocks are invalid
- Activities must fit within parent location
- Commute gaps between locations are required
- Time coverage must be exhaustive (08:00-22:00)

---

## 4. Mocked or Assumed Functionality

### 4.1 Currently Mocked Components

The frontend contains extensive mock data (90KB+ in `mock-data.ts`):

#### Destination Data
```typescript
export const DESTINATIONS: Record<string, DestinationData> = {
    switzerland: { /* 7 properties */ },
    slovenia: { /* ... */ },
    italy: { /* ... */ },
    // ... 6 destinations total
}
```
**Real Backend:** Destination database with full metadata, images, curated content

#### Flight Data
```typescript
export const FLIGHTS_BY_DESTINATION: Record<string, FlightOption[]>
export const RETURN_FLIGHTS_BY_DESTINATION: Record<string, FlightOption[]>
export const FLIGHT_GRAPH_DATA: FlightStrategyData
```
**Real Backend:** Integration with GDS (Global Distribution System) or airline APIs for real-time availability and pricing

#### Hotel Data
```typescript
export const HOTELS_BY_DESTINATION: Record<string, HotelOption[]>
export const ROOMS: RoomOption[]
```
**Real Backend:** Integration with hotel aggregators (Booking.com API, Hotels.com, etc.) or direct property connections

#### Activity Data
```typescript
export const ACTIVITIES_BY_DESTINATION: Record<string, Record<number, ActivityOption[]>>
```
**Real Backend:** Integration with activity platforms (Viator, GetYourGuide) or curated database

#### Pre-Trip Data
```typescript
export const WEATHER_BY_DESTINATION: Record<string, WeatherData>
export const VISA_REQUIREMENTS: Record<string, VisaRequirement>
export const PACKING_TEMPLATES: Record<string, PackingItem[]>
```
**Real Backend:**
- Weather API integration (OpenWeatherMap, Weather.com)
- Visa requirement database (per passport nationality)
- AI-generated packing recommendations

### 4.2 Demo Mode Fallback

The frontend gracefully handles backend unavailability:

```typescript
// session-store.ts
if (!isConnected) {
    // Provide mock response in demo mode
    setTimeout(() => {
        const mockResponse = {
            content: `Thanks for your message! I'm currently in demo mode...`
        };
    }, 500);
}
```

**Real Backend Should:**
- Provide genuine AI responses via streaming
- Maintain conversation context
- Execute function calls from agents
- Return structured data for UI rendering

### 4.3 Hardcoded Default Conversation

The demo includes a pre-populated conversation for "Rohit Pandey":

```typescript
const ROHIT_DEFAULT_MESSAGES: ChatMessage[] = [
    { id: 'rohit_msg_1', type: 'user', content: "Planning a trip to Switzerland..." },
    { id: 'rohit_msg_2', type: 'agent', content: "Switzerland in late September..." },
    // ... 5 messages total
];
```

**Real Backend:** Dynamic conversations generated by AI agents based on user input

### 4.4 Pre-Initialized Itinerary

The demo loads a complete 7-day Switzerland itinerary:

```typescript
// itinerary-mock-data.ts
export const TRIP_METADATA = {
    applicantName: "Rohit Pandey",
    startDate: "2026-09-26",
    endDate: "2026-10-02",
    totalDays: 7
};

export const PRE_INITIALIZED_DAYS = {
    // 7 days with layer1Segments and placedEvents
};
```

**Real Backend:** Itinerary generated dynamically based on:
- AI recommendations
- User selections
- Booking confirmations

---

## 5. Application Flow from Backend Perspective

### 5.1 Phase 1: Vibe Check (Inspiration)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant AI as AI Agents

    U->>FE: Land on homepage
    FE->>BE: GET /destinations
    BE-->>FE: Destination catalog
    U->>FE: Apply filters (dates, travelers, type)
    FE->>BE: GET /destinations/recommendations?params
    BE->>AI: place_agent: "Find destinations matching..."
    AI-->>BE: Ranked destination list
    BE-->>FE: Personalized recommendations
    U->>FE: Swipe right on destination
    FE->>BE: POST /users/{id}/preferences/likes
    BE-->>FE: Updated preferences
```

**Backend Responsibilities:**
- Store and retrieve destination metadata
- Track user swipe history (likes/dislikes)
- Use place_agent for personalized recommendations
- Filter destinations by season, trip type, traveler count

---

### 5.2 Phase 2A: Flight Selection

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant GDS as GDS/Airlines

    U->>FE: Select "Flexible Dates"
    FE->>BE: GET /flights/price-calendar?route&dateWindow
    BE->>GDS: Query price availability
    GDS-->>BE: Price matrix
    BE-->>FE: Outbound + return price graphs
    U->>FE: Select departure date on graph
    FE->>BE: GET /flights/search?route&date
    BE->>GDS: Search specific flights
    GDS-->>BE: Flight options
    BE-->>FE: Available flights with pricing
    U->>FE: Select outbound + return flights
    FE->>BE: POST /trips/{id}/flights (draft)
    BE-->>FE: Draft booking saved
```

**Backend Responsibilities:**
- Integration with flight search APIs
- Flexible date price aggregation
- Draft booking storage before payment
- Seat availability tracking

---

### 5.3 Phase 2B: Hotel Selection

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant HotelAPI as Hotel API

    U->>FE: Enter Hotels phase
    FE->>BE: GET /destinations/{id}/cities
    BE-->>FE: City list with metadata
    FE->>BE: GET /hotels/search?city&dates
    BE->>HotelAPI: Query availability
    HotelAPI-->>BE: Hotel options
    BE-->>FE: Hotels with rooms and pricing
    U->>FE: Select hotel and room
    FE->>BE: POST /trips/{id}/hotels (draft)
    BE-->>FE: Draft booking saved
```

**Backend Responsibilities:**
- Multi-city hotel search
- Room availability and pricing
- Stay duration calculations
- Draft booking storage

---

### 5.4 Phase 2C: Itinerary Building

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant AI as AI Agents

    U->>FE: Enter Itinerary phase
    FE->>BE: GET /activities?destination
    BE->>AI: itinerary_agent: "Suggest activities..."
    AI-->>BE: Curated activity list
    BE-->>FE: Activities by location
    U->>FE: Add location block to day
    FE->>BE: PUT /trips/{id}/days/{dayId}/layer1
    BE-->>FE: Updated day structure
    U->>FE: Drag activity to time slot
    FE->>BE: PUT /trips/{id}/days/{dayId}/events
    BE-->>FE: Event added with validation
    FE->>BE: GET /commute?from&to&mode
    BE-->>FE: Commute duration
```

**Backend Responsibilities:**
- Activity recommendations by location and time
- Layer 1 segment management (locations/commutes)
- Event placement validation
- Commute calculation between locations
- Time conflict detection

---

### 5.5 Phase 3: Smart Checkout

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant Payment as Payment Gateway

    U->>FE: Review trip summary
    FE->>BE: GET /trips/{id}/summary
    BE-->>FE: Complete pricing breakdown
    U->>FE: Enter traveler details
    FE->>BE: PUT /trips/{id}/travelers
    BE-->>FE: Travelers validated
    U->>FE: Select payment method
    FE->>BE: POST /bookings
    BE->>Payment: Process payment
    Payment-->>BE: Transaction result
    BE-->>FE: Booking confirmation
    BE->>U: Confirmation email
```

**Backend Responsibilities:**
- Final price calculation with taxes
- Traveler information validation
- Payment processing integration
- Booking record creation
- Confirmation email dispatch
- Generate booking reference numbers

---

### 5.6 Phase 4: Anxiety Killer (Pre-Trip)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant Weather as Weather API

    FE->>BE: GET /trips/{id}/pre-trip-data
    BE->>Weather: Get forecast for destination
    Weather-->>BE: Weather data
    BE-->>FE: Countdown, weather alerts, packing list
    U->>FE: Check packing item
    FE->>BE: PUT /trips/{id}/packing/{itemId}
    BE-->>FE: Updated checklist
    FE->>BE: GET /visa-requirements?passport&destination
    BE-->>FE: Visa status and requirements
```

**Backend Responsibilities:**
- Weather forecast integration
- Packing list generation based on weather + activities
- Visa requirement lookup
- Document reminder scheduling
- Countdown calculations

---

### 5.7 Phase 5: Co-Pilot (In-Trip)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant AI as AI Agents
    participant External as External APIs

    loop Real-time monitoring
        BE->>External: Check flight status
        BE->>External: Check weather
        BE->>External: Check closures
        External-->>BE: Updates
        BE->>AI: trip_monitor_agent: Analyze impact
        AI-->>BE: Disruption assessment
        BE-->>FE: Push notification (SSE)
    end
    
    Note over FE: "Gornergrat Bahn suspended"
    FE->>BE: GET /trips/{id}/alternatives
    BE->>AI: in_trip_agent: "Suggest alternatives..."
    AI-->>BE: Alternative plan
    BE-->>FE: New plan preview
    U->>FE: Accept alternative
    FE->>BE: POST /trips/{id}/plan-switch
    BE-->>FE: Updated itinerary + refund info
```

**Backend Responsibilities:**
- Continuous trip monitoring
- Real-time disruption detection
- AI-powered alternative suggestions
- Plan modification and rebooking
- Refund processing
- Push notifications via SSE

---

### 5.8 Phase 6: Memory Loop (Post-Trip)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant AI as AI Agents

    FE->>BE: GET /trips/{id}/summary
    BE-->>FE: Trip stats and timeline
    FE->>BE: GET /trips/{id}/feedback-prompts
    BE->>AI: memory_agent: Generate preference questions
    AI-->>BE: Contextual questions
    BE-->>FE: Preference learning prompts
    U->>FE: Answer preference question
    FE->>BE: POST /users/{id}/preferences
    BE-->>FE: Preference saved
    FE->>BE: POST /trips/{id}/ratings
    BE-->>FE: Feedback recorded
```

**Backend Responsibilities:**
- Trip statistics aggregation
- Contextual preference question generation
- Preference profile updates
- Feedback collection and storage
- Apply learnings to future recommendations

---

## 6. Non-Functional Considerations

### 6.1 Scalability

**Horizontal Scaling:**
- Stateless API servers behind load balancer
- SSE connections managed by dedicated real-time service
- AI agent workload distributed across inference servers

**Data Scaling:**
- Read replicas for destination/activity catalog
- Sharding by user ID for trip data
- Cache layer for frequently accessed data

**Estimated Load Patterns:**
| Operation | Frequency | Scaling Strategy |
|-----------|-----------|------------------|
| Chat messages | High (SSE streaming) | WebSocket/SSE cluster |
| Search queries | Medium | Read replicas + caching |
| Bookings | Low | Primary database |
| Real-time monitoring | Continuous | Background workers |

### 6.2 Performance

**Response Time Targets:**
| Operation | Target | Strategy |
|-----------|--------|----------|
| Page load data | < 500ms | Edge caching, CDN |
| Search results | < 1.5s | Pre-aggregated data, parallel queries |
| AI responses | Streaming | SSE with chunked delivery |
| Booking confirmation | < 3s | Async processing, optimistic UI |

**Caching Strategy:**
- Destination catalog: CDN with 24h TTL
- Hotel/flight prices: Redis with 5-10 min TTL
- User preferences: Request-scoped cache
- Weather data: 1-hour cache with background refresh

### 6.3 Reliability

**Failure Scenarios and Handling:**

| Scenario | Impact | Mitigation |
|----------|--------|------------|
| AI service unavailable | Chat degraded | Fallback to template responses |
| Flight API timeout | Search fails | Retry with backoff, cached results |
| Payment failure | Booking blocked | Clear error messaging, retry option |
| Database unavailable | Full outage | Primary-replica failover |
| SSE disconnection | Real-time updates lost | Automatic reconnection with state sync |

**Resilience Patterns:**
- Circuit breakers for external API calls
- Retry with exponential backoff
- Graceful degradation to cached/mock data
- Health checks and automatic recovery

### 6.4 Error Handling

**Error Categories:**

| Category | Example | User-Facing Message |
|----------|---------|---------------------|
| Validation | Invalid dates | "Return date must be after departure" |
| Availability | Hotel sold out | "Room no longer available. Try another option" |
| Payment | Card declined | "Payment failed. Please try another card" |
| Network | API timeout | "We're having trouble connecting. Retrying..." |
| Authorization | Session expired | "Please log in again to continue" |

**Logging and Monitoring:**
- Structured logging with correlation IDs
- Error rate dashboards
- Latency percentile tracking
- User journey funnel analytics

### 6.5 Security

**Authentication:**
- Token-based authentication (JWT)
- Session expiry with refresh tokens
- Rate limiting on authentication endpoints

**Authorization:**
- Users can only access their own trips
- Role-based access for admin functions
- API key authentication for agent calls

**Data Protection:**
- Encryption at rest for PII (passport, payment)
- HTTPS for all communications
- Tokenization for payment data (PCI compliance)
- Secure session management

**Compliance Considerations:**
- GDPR (EU user data handling)
- PCI-DSS (payment processing)
- Travel industry regulations (IATA, etc.)

### 6.6 Data Integrity

**Transaction Management:**
- Atomic booking operations (flight + hotel + activities)
- Rollback capability for failed multi-step bookings
- Idempotency for payment operations

**Consistency:**
- Eventual consistency acceptable for recommendations
- Strong consistency required for bookings and payments
- Conflict resolution for concurrent itinerary edits

**Backup and Recovery:**
- Daily database backups
- Point-in-time recovery capability
- Cross-region replication for disaster recovery

---

## 7. Agent Architecture (Backend AI)

The documentation references multiple specialized AI agents:

| Agent | Purpose | Backend Implementation |
|-------|---------|------------------------|
| `place_agent` | Destination discovery and recommendations | LLM with destination knowledge base |
| `flights_agent` | Flight search and price optimization | GDS integration + pricing logic |
| `hotels_agent` | Accommodation matching | Hotel API integration + ranking |
| `itinerary_agent` | Daily schedule planning | LLM with activity database |
| `pre_trip_agent` | Pre-departure preparation | Weather + packing + visa rules |
| `in_trip_agent` | Real-time trip monitoring | Event-driven disruption detection |
| `trip_monitor_agent` | Continuous monitoring | Background polling service |
| `day_of_agent` | Daily activity management | Context-aware recommendations |
| `post_trip_agent` | Post-trip analysis | Feedback processing |
| `memory_agent` | Preference learning | ML-based preference extraction |

**Agent Communication Pattern:**
```
User Message → Orchestrator → Route to Agent → LLM Inference → 
Function Calls → External APIs → Structured Response → Stream to UI
```

---

## 8. Summary: What Needs to Be Built

### Exists Today (Frontend)
- ✅ Complete UI for all 6 phases
- ✅ Zustand state management
- ✅ Mock data for destinations, flights, hotels, activities
- ✅ SSE client for streaming
- ✅ Drag-and-drop itinerary editor
- ✅ Interactive maps
- ✅ Chat interface

### Must Be Built (Backend)

| Priority | Component | Effort |
|----------|-----------|--------|
| **Critical** | AI Agent orchestration framework | High |
| **Critical** | User authentication and session management | Medium |
| **Critical** | Trip data persistence (PostgreSQL) | Medium |
| **Critical** | SSE streaming infrastructure | Medium |
| **High** | Flight search API integration | High |
| **High** | Hotel search API integration | High |
| **High** | Payment processing integration | High |
| **Medium** | Activity/POI catalog management | Medium |
| **Medium** | Weather API integration | Low |
| **Medium** | Visa requirement database | Low |
| **Medium** | Real-time trip monitoring | Medium |
| **Low** | Preference learning system | High |
| **Low** | Email notification service | Low |
| **Low** | Analytics and reporting | Medium |

---

## 9. Recommended Technology Stack

Based on the existing frontend (Next.js, TypeScript) and requirements:

| Layer | Recommendation | Rationale |
|-------|----------------|-----------|
| **API Framework** | FastAPI (Python) or NestJS (TypeScript) | SSE support, async, OpenAPI docs |
| **AI/LLM** | ADK agents (existing), LangChain, or custom | Orchestration flexibility |
| **Database** | PostgreSQL | Relational data, JSON support |
| **Cache** | Redis | Session state, price caching |
| **Search** | Elasticsearch | Activity/destination search |
| **Queue** | RabbitMQ or Redis Streams | Background jobs |
| **Monitoring** | Prometheus + Grafana | Metrics and alerting |
| **Logging** | ELK Stack or Datadog | Centralized logging |

---

*Document Version: 1.0*  
*Created: December 2025*  
*Based on: Codebase analysis of Travel Concierge UI*
