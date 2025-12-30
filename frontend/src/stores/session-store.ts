/**
 * Session Store - Manages API state and agent communication
 */

import { create } from 'zustand';
import {
    createSession,
    streamMessage,
    AgentEvent,
    extractTextFromEvent,
    extractFunctionCalls,
    extractFunctionResponses,
    TripPhase,
    detectPhaseFromAgent,
} from '@/lib/api-client';

export interface ChatMessage {
    id: string;
    type: 'user' | 'agent' | 'system';
    content: string;
    author?: string;
    timestamp: Date;
    functionCall?: {
        name: string;
        args: Record<string, unknown>;
    };
    functionResponse?: {
        name: string;
        response: unknown;
    };
}

export interface AgentOutput {
    place?: unknown;           // DestinationIdeas from place_agent
    poi?: unknown;             // POISuggestions from poi_agent
    flight?: unknown;          // FlightsSelection from flight_search_agent
    seat?: unknown;            // SeatsSelection from flight_seat_selection_agent
    hotel?: unknown;           // HotelSelection from hotel_search_agent
    room?: unknown;            // RoomSelection from hotel_room_selection_agent
    daily_checks?: unknown;    // MonitorResults from trip_monitor_agent
    itinerary?: unknown;       // Itinerary from itinerary_agent
}

export interface ConversationHistory {
    id: string;
    title: string;
    messages: ChatMessage[];
    agentOutputs: AgentOutput;
    createdAt: Date;
    lastMessageAt: Date;
}

interface SessionState {
    // Session info
    userId: string;
    sessionId: string;
    isConnected: boolean;
    isLoading: boolean;
    error: string | null;

    // Trip phase detection
    currentPhase: TripPhase;
    currentAgent: string | null;

    // Flight strategy state (for sync between chat and canvas)
    flightStrategy: 'pending' | 'fixed' | 'flexible' | null;

    // Track if demo script has run in this session
    hasRunDemoScript: boolean;

    // Chat history
    messages: ChatMessage[];

    // Agent outputs (structured data from function responses)
    agentOutputs: AgentOutput;

    // Conversation history
    conversationHistory: ConversationHistory[];

    // Actions
    initSession: (userId?: string) => Promise<void>;
    sendMessage: (message: string) => Promise<void>;
    clearMessages: () => void;
    setPhase: (phase: TripPhase) => void;
    setFlightStrategy: (strategy: 'pending' | 'fixed' | 'flexible' | null) => void;
    setHasRunDemoScript: (hasRun: boolean) => void;
    reset: () => void;

    // Canvas-Chat synchronization action
    addCanvasInteractionMessage: (
        userMessage: string,
        aiMessage: string,
        aiAuthor?: string
    ) => void;

    // New conversation history actions
    saveCurrentConversation: () => void;
    loadConversation: (id: string) => void;
    deleteConversation: (id: string) => void;
    startNewConversation: () => void;
}

const generateUserId = () => `user_${Date.now().toString(36)}`;
const generateSessionId = () => `session_${Date.now().toString(36)}`;

// Rohit Pandey's default conversation for demo
const ROHIT_DEFAULT_MESSAGES: ChatMessage[] = [
    {
        id: 'rohit_msg_1',
        type: 'user',
        content: "Planning a trip to Switzerland in late September 2026. Looking for mountains, lakes, and authentic experiences. Flying from Delhi.",
        timestamp: new Date(),
    },
    {
        id: 'rohit_msg_2',
        type: 'agent',
        content: `Switzerland in late September—what a wonderful choice, Rohit! 🇨🇭

The Swiss Alps are stunning that time of year with golden autumn colors, crisp mountain air, and fewer crowds. Based on your preferences, I've highlighted some incredible experiences you could build your trip around:`,
        author: 'place_agent',
        timestamp: new Date(),
    },
    {
        id: 'rohit_msg_3',
        type: 'agent',
        content: `Here are some top destinations for your Switzerland adventure:

🏔️ **Bernese Oberland Region**
• Interlaken, Grindelwald & Lauterbrunnen
• Spectacular lakes and 72 waterfalls
• First Cliff Walk & Schilthorn panoramas

🏰 **Historic Towns**
• Thun's lakefront old town & castle
• Lucerne's Chapel Bridge & lion monument
• Zurich's old town & chocolate experiences

🚞 **Scenic Journeys**
• Lake Brienz boat cruises
• Mountain railways and cable cars
• Trottibike descents through alpine meadows

Swipe right on what catches your eye! 👆`,
        author: 'poi_agent',
        timestamp: new Date(),
    },
    {
        id: 'rohit_msg_4',
        type: 'user',
        content: "❤️ Loved: Switzerland (Alps, Lakes, Adventures, Chocolate)",
        timestamp: new Date(),
    },
    {
        id: 'rohit_msg_5',
        type: 'agent',
        content: `Excellent choices! 🎯✨

Switzerland it is! I'll plan you an amazing 7-day adventure from September 26th to October 2nd, 2026. Here's what you can expect:

• **Base camp in Münsingen** - Charming apartment near Bern
• **Lake cruises & mountain peaks** - Brienz, Harder Kulm, Schilthorn
• **Adventure activities** - First Cliff Walk, Trottibike, cascading waterfalls
• **City exploration** - Lucerne's bridges, Zurich's chocolate factory

Shall I look at flights from Delhi and accommodations next?`,
        author: 'place_agent',
        timestamp: new Date(),
    },
];

// Clear persisted state in development to prevent HMR issues
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    // Uncomment the line below if HMR issues persist with stale state
    // localStorage.removeItem('Digital Wingmen-session');
}

export const useSessionStore = create<SessionState>((set, get) => ({
    // Initial state with Alex's default conversation
    userId: '',
    sessionId: '',
    isConnected: false,
    isLoading: false,
    error: null,
    currentPhase: 'pre-booking',
    currentAgent: 'place_agent',
    flightStrategy: null,
    hasRunDemoScript: false,
    messages: ROHIT_DEFAULT_MESSAGES,
    agentOutputs: {},
    conversationHistory: [],

    // Initialize session with backend
    initSession: async (userId?: string) => {
        const uid = userId || get().userId || generateUserId();
        const sid = generateSessionId();

        set({ isLoading: true, error: null });

        try {
            await createSession(uid, sid);
            set({
                userId: uid,
                sessionId: sid,
                isConnected: true,
                isLoading: false,
            });
        } catch (error) {
            // Backend not available - continue in mock/demo mode
            console.warn('Backend not available, running in demo mode:', (error as Error).message);
            set({
                userId: uid,
                sessionId: sid,
                isConnected: false, // Mark as not connected but don't block the app
                isLoading: false,
                error: null, // Don't show error to user in demo mode
            });
        }
    },

    // Send message and stream response
    sendMessage: async (message: string) => {
        const { isConnected } = get();

        if (!isConnected) {
            // Auto-initialize session if not connected
            await get().initSession();
        }

        const userMessage: ChatMessage = {
            id: `msg_${Date.now()}`,
            type: 'user',
            content: message,
            timestamp: new Date(),
        };

        set((state) => ({
            messages: [...state.messages, userMessage],
            isLoading: true,
            error: null,
        }));

        // Check if still not connected after init attempt (demo mode)
        if (!get().isConnected) {
            // Provide mock response in demo mode
            setTimeout(() => {
                const mockResponse: ChatMessage = {
                    id: `msg_${Date.now()}_mock`,
                    type: 'agent',
                    content: `Thanks for your message! I'm currently in demo mode without a backend connection.\n\n**Your message:** "${message.slice(0, 100)}${message.length > 100 ? '...' : ''}"\n\nTo experience the full AI travel assistant, please start the backend server at \`127.0.0.1:8000\`.\n\nIn the meantime, you can explore the demo by:\n• Selecting flights, hotels, and activities on the right panel\n• Going through the booking flow\n• Testing the Pre-Trip, In-Trip, and Post-Trip phases`,
                    author: 'demo_agent',
                    timestamp: new Date(),
                };
                set((state) => ({
                    messages: [...state.messages, mockResponse],
                    isLoading: false,
                }));
            }, 500);
            return;
        }

        try {
            await streamMessage(
                get().userId,
                get().sessionId,
                message,
                // On each event
                (event: AgentEvent) => {
                    const text = extractTextFromEvent(event);
                    const functionResponses = extractFunctionResponses(event);

                    // Update current agent
                    if (event.author) {
                        set({ currentAgent: event.author });

                        // Detect phase from agent
                        const phase = detectPhaseFromAgent(event.author);
                        if (phase) {
                            set({ currentPhase: phase });
                        }
                    }

                    // Add text messages
                    if (text) {
                        const agentMessage: ChatMessage = {
                            id: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
                            type: 'agent',
                            content: text,
                            author: event.author,
                            timestamp: new Date(),
                        };
                        set((state) => ({
                            messages: [...state.messages, agentMessage],
                        }));
                    }

                    // Process function responses (structured data from agents)
                    for (const fr of functionResponses) {
                        const agentOutputKey = getAgentOutputKey(fr.name);
                        if (agentOutputKey) {
                            set((state) => ({
                                agentOutputs: {
                                    ...state.agentOutputs,
                                    [agentOutputKey]: fr.response,
                                },
                            }));
                        }
                    }
                },
                // On error
                (error: Error) => {
                    set({
                        error: error.message,
                        isLoading: false,
                    });
                },
                // On complete
                () => {
                    set({ isLoading: false });
                }
            );
        } catch (error) {
            // If API call fails, provide a friendly message
            const mockResponse: ChatMessage = {
                id: `msg_${Date.now()}_error`,
                type: 'agent',
                content: `I'm having trouble connecting to the backend. Running in demo mode!\n\nYou can still explore all the UI features by selecting options on the right panel.`,
                author: 'demo_agent',
                timestamp: new Date(),
            };
            set((state) => ({
                messages: [...state.messages, mockResponse],
                isLoading: false,
                error: null,
            }));
        }
    },

    // Clear chat history
    clearMessages: () => {
        set({ messages: [], agentOutputs: {} });
    },

    // Manually set phase
    setPhase: (phase: TripPhase) => {
        set({ currentPhase: phase });
    },

    // Set flight strategy (for sync between chat and canvas)
    setFlightStrategy: (strategy: 'pending' | 'fixed' | 'flexible' | null) => {
        set({ flightStrategy: strategy });
    },

    // Set demo script run state
    setHasRunDemoScript: (hasRun: boolean) => {
        set({ hasRunDemoScript: hasRun });
    },

    // Add synchronized messages from canvas interactions
    addCanvasInteractionMessage: (
        userMessage: string,
        aiMessage: string,
        aiAuthor: string = 'Digital Wingmen'
    ) => {
        const timestamp = Date.now();
        const userMsg: ChatMessage = {
            id: `canvas_user_${timestamp}`,
            type: 'user',
            content: userMessage,
            timestamp: new Date(),
        };
        const aiMsg: ChatMessage = {
            id: `canvas_ai_${timestamp}`,
            type: 'agent',
            content: aiMessage,
            author: aiAuthor,
            timestamp: new Date(),
        };
        set((state) => ({
            messages: [...state.messages, userMsg, aiMsg],
        }));
    },

    // Reset everything
    reset: () => {
        set({
            userId: '',
            sessionId: '',
            isConnected: false,
            isLoading: false,
            error: null,
            currentPhase: 'pre-booking',
            currentAgent: null,
            flightStrategy: null,
            hasRunDemoScript: false,
            messages: [],
            agentOutputs: {},
        });
    },

    // Save current conversation to history
    saveCurrentConversation: () => {
        const { messages, agentOutputs, conversationHistory } = get();

        // Only save if there are messages
        if (messages.length === 0) return;

        // Get title from first user message or default
        const firstUserMessage = messages.find(m => m.type === 'user');
        const title = firstUserMessage
            ? firstUserMessage.content.slice(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '')
            : 'New Conversation';

        const conversation: ConversationHistory = {
            id: `conv_${Date.now()}`,
            title,
            messages: [...messages],
            agentOutputs: { ...agentOutputs },
            createdAt: messages[0]?.timestamp || new Date(),
            lastMessageAt: messages[messages.length - 1]?.timestamp || new Date(),
        };

        set({
            conversationHistory: [conversation, ...conversationHistory],
        });
    },

    // Load a conversation from history
    loadConversation: (id: string) => {
        const { conversationHistory } = get();
        const conversation = conversationHistory.find(c => c.id === id);

        if (conversation) {
            set({
                messages: [...conversation.messages],
                agentOutputs: { ...conversation.agentOutputs },
            });
        }
    },

    // Delete a conversation from history
    deleteConversation: (id: string) => {
        set((state) => ({
            conversationHistory: state.conversationHistory.filter(c => c.id !== id),
        }));
    },

    // Start a new conversation (save current and clear)
    startNewConversation: () => {
        const { saveCurrentConversation, clearMessages, initSession } = get();

        // Save current conversation if it has messages
        saveCurrentConversation();

        // Clear current messages
        clearMessages();

        // Re-initialize session for fresh state
        initSession();
    },
}));

/**
 * Maps function response names to agentOutputs keys
 */
function getAgentOutputKey(functionName: string): keyof AgentOutput | null {
    const mapping: Record<string, keyof AgentOutput> = {
        place_agent: 'place',
        poi_agent: 'poi',
        flight_search_agent: 'flight',
        flight_seat_selection_agent: 'seat',
        hotel_search_agent: 'hotel',
        hotel_room_selection_agent: 'room',
        trip_monitor_agent: 'daily_checks',
        itinerary_agent: 'itinerary',
    };
    return mapping[functionName] || null;
}
