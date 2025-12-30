# Digital Wingmen Travel Concierge

An AI-powered travel planning application that combines an intelligent multi-agent backend with a modern, immersive frontend to deliver a personalized travel concierge experience—going beyond traditional chatbots to create truly engaging user journeys.

## 🎬 Demo

## Demo Video

<div align="center">
  <a href="https://www.youtube.com/watch?v=cZL_r0UEiCc">
    <img src="https://img.youtube.com/vi/cZL_r0UEiCc/maxresdefault.jpg" alt="Watch the video" style="width:100%;">
  </a>
</div>

[Click here to watch the full demo on YouTube](https://www.youtube.com/watch?v=cZL_r0UEiCc)

<!-- 
Option B - Using a GIF:
![Demo](./assets/demo.gif)

Option C - Host on a platform and embed:
- Upload to YouTube/Vimeo and embed the link
- Use GitHub's video upload feature by dragging the video into an issue/PR, then copy the generated URL

Example YouTube embed:
[![Demo Video](https://img.youtube.com/vi/YOUR_VIDEO_ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=YOUR_VIDEO_ID)
-->

> ⚠️ **Integration Status:** The frontend and backend are currently **decoupled** and not yet connected. All backend functionality displayed in the UI is **mocked** for demonstration purposes.

---

## 🌟 Project Overview

This repository contains the source code for **Digital Wingmen Travel Concierge**, an end-to-end AI travel planning solution. It is organized into two main components:

- **Frontend:** A Next.js 14+ React application featuring a premium, immersive UI for trip planning. Built with OpenLayers-powered interactive maps, dynamic itinerary canvases, and a conversational chat interface—all working in harmony to create an engaging travel planning experience.

- **Backend:** A Python-based multi-agent system built with Google's Agent Development Kit (ADK). A cohort of specialized agents mimics having a personal travel concierge—handling everything from trip inspiration and activity planning to flight/hotel booking, pre-trip preparation, real-time in-trip assistance, and post-trip feedback collection.

### 💡 The Hybrid Canvas+Chat Philosophy

Traditional chatbots are often trapped in a text-only paradigm—functional but uninspiring. Conversely, standalone UIs lack the contextual intelligence that makes AI truly helpful. **This project takes a hybrid approach:**

> A conversational AI chatbot works alongside a **dynamic canvas** that renders interactive elements—maps, itineraries, selections—in real-time sync with the conversation. The chat guides, the canvas visualizes, and both evolve together. The result: users get the intuitive power of natural language *and* the immersive experience of rich, interactive visuals.

### Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI-Powered Planning** | Multiple specialized agents collaborate to provide personalized travel recommendations |
| 🗺️ **Interactive Maps** | OpenLayers-based map with city selection, route visualization, and animated highlights |
| ✈️ **Flight & Hotel Search** | Integrated search for flights and accommodations with seat/room selection interfaces |
| 📅 **Itinerary Canvas** | Day-by-day visual trip planning with activities, timings, and live cost breakdowns |
| 💬 **Conversational Interface** | Collapsible chat panel for natural language interaction with the AI concierge |
| 🎨 **Canvas+Chat Sync** | Dynamic UI elements render in alignment with the ongoing conversation |
| 🌍 **Full Trip Lifecycle** | Support from inspiration → booking → pre-trip prep → in-trip assistance → post-trip feedback |

---

## 📁 Project Structure

```text
digital-wingmen-travel-concierge/
├── backend/                    # Python ADK multi-agent system
│   ├── travel_concierge/       # Main agent package
│   │   ├── sub_agents/         # Specialized agents (inspiration, planning, booking, etc.)
│   │   ├── shared_libraries/   # Common utilities and types
│   │   └── tools/              # Agent tools (map, memory, etc.)
│   ├── tests/                  # Unit and integration tests
│   ├── eval/                   # Agent evaluation data
│   ├── deployment/             # Deployment scripts for Vertex AI
│   └── README.md               # Backend-specific documentation
│
├── frontend/                   # Next.js React application
│   ├── src/
│   │   ├── app/                # Next.js app router pages
│   │   ├── components/         # React components (trip-studio, chat, canvas views)
│   │   ├── lib/                # Utilities, mock data, state stores
│   │   └── styles/             # CSS and styling
│   ├── public/                 # Static assets
│   └── README.md               # Frontend-specific documentation
│
├── .gitignore                  # Git ignore rules
└── README.md                   # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Frontend:** Node.js 18+ and npm/yarn/pnpm
- **Backend:** Python 3.10+, uv package manager, Google Cloud Project

---

### Backend Setup

The backend is a sophisticated multi-agent system built with Google's Agent Development Kit (ADK), designed to act as a personal travel concierge through coordinated AI agents.

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   curl -LsSf https://astral.sh/uv/install.sh | sh  # Install uv if needed
   uv sync
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your Google Cloud credentials and API keys
   ```

4. **Authenticate with Google Cloud:**
   ```bash
   gcloud auth application-default login
   ```

5. **Run the agent:**
   ```bash
   # CLI mode
   adk run travel_concierge
   
   # Web interface
   adk web
   ```

For detailed backend instructions, please refer to the [Backend README](./backend/README.md).

---

### Frontend Setup

The frontend is a Next.js application showcasing the hybrid Canvas+Chat experience—where conversation and visualization work as one.

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or yarn install / pnpm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open [http://localhost:3000](http://localhost:3000)** in your browser.

For detailed frontend instructions, please refer to the [Frontend README](./frontend/README.md).

---

## 🏗️ Architecture

### Backend - Multi-Agent System

The backend employs a cohort of specialized agents, each handling a distinct phase of the traveler's journey:

| Agent | Purpose |
|-------|---------|
| **Inspiration Agent** | Interacts with users to suggest destinations and activities, sparking travel ideas |
| **Planning Agent** | Orchestrates flight/hotel selection and generates comprehensive itineraries |
| **Booking Agent** | Handles payment processing and reservation confirmations |
| **Pre-Trip Agent** | Fetches visa requirements, medical advisories, weather alerts, and travel warnings |
| **In-Trip Agent** | Monitors booking changes, provides real-time transit help, and acts as an informative guide |
| **Post-Trip Agent** | Collects feedback and extracts preferences to enhance future recommendations |

### Frontend - Immersive React/Next.js UI

The frontend implements the hybrid Canvas+Chat paradigm through these key components:

| Component | Description |
|-----------|-------------|
| **Trip Studio** | Main orchestration layer combining map, chat, and canvas views |
| **Chat Interface** | Collapsible conversational panel for natural language interaction |
| **Interactive Map** | OpenLayers-powered visualization with city markers and animated selections |
| **Itinerary Canvas** | Day-by-day deck view with activities, timings, and drag-and-drop organization |
| **Review Flow** | Final booking confirmation with traveler details and cost summary |

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
uv sync --dev
uv run pytest tests    # Unit tests
uv run pytest eval     # Agent trajectory tests
```

### Frontend Tests
```bash
cd frontend
npm run lint           # Linting
npm run build          # Type checking and build
```

---

## 🛠️ Tech Stack

### Backend
- Python 3.10+
- Google Agent Development Kit (ADK)
- Google Cloud Vertex AI
- Google Maps Platform APIs
- FastAPI (for API server mode)

### Frontend
- Next.js 14+ (App Router)
- React 18+
- TypeScript
- OpenLayers (Maps)
- Zustand (State Management)
- Tailwind CSS

---

## 📚 Additional Resources

- [Google Agent Development Kit Documentation](https://developers.google.com/agent-development-kit)
- [Next.js Documentation](https://nextjs.org/docs)
- [Google Maps Platform](https://developers.google.com/maps)

---

## 👥 Team

This project was built by:

| Name | LinkedIn |
|------|----------|
| **Vansh Arora** | [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/vanshar0ra/) |
| **Jeetendra Kumar Sharma** | [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/jeetkarsh/) |
| **Prasoon Singh** | [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/prasoons075/) |
| **Shukl Walvekar** | [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/shukl-walvekar/) |
| **Arghadeep Saha** | [![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/arghadeep-saha-b20379255/) |

---

## 📄 License

This project is for personal/educational use. Please refer to individual component licenses for specific terms.
