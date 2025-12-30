"use client";

import * as React from "react";
import { DraggableMiniCard, MiniCardProps } from "./mini-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AgentBadge } from "@/components/ui/phase-badge";
import { PaperPlaneRight, Sparkle, Warning, WifiSlash, Trash, Plus, ClockCounterClockwise } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useSessionStore, ChatMessage } from "@/stores/session-store";
import { useAgentActivityStore } from "@/stores/agent-activity-store";
import { TravelHistoryPanel } from "./travel-history-panel";
import { generateWelcomeMessage, getDestinationData } from "@/lib/mock-data";

// Fallback suggestions when backend not available
const FALLBACK_SUGGESTIONS: MiniCardProps[] = [
    {
        id: "hotel-1",
        title: "Hotel Nolitan",
        rating: 4.8,
        ratingCount: 120,
        price: "$320",
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=300&q=80",
        category: "lodging",
    },
    {
        id: "activity-1",
        title: "TeamLabs Planets",
        rating: 4.9,
        ratingCount: 3400,
        price: "$45",
        image: "https://images.unsplash.com/photo-1595856450160-5f21782245b7?auto=format&fit=crop&w=300&q=80",
        category: "activity",
    },
    {
        id: "food-1",
        title: "Sushi Dai",
        rating: 4.7,
        ratingCount: 890,
        price: "$80",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=300&q=80",
        category: "food",
    },
];

interface ChatInterfaceProps {
    initialQuery?: string | null;
    destinationId?: string;
    tripData?: {
        destination?: string;
        country?: string;
        emoji?: string;
        startDate?: string;
        endDate?: string;
        travelers?: number;
    };
    vibeChatHistory?: {
        type: "user" | "agent";
        content: string;
    }[];
}

// Global lock to prevent script re-running during client-side navigation
// let hasScriptRunThisSession = false;

export function ChatInterface({ initialQuery, destinationId, tripData, vibeChatHistory }: ChatInterfaceProps) {
    const {
        messages,
        isLoading,
        isConnected,
        error,
        currentAgent,
        sendMessage,
        initSession,
        clearMessages,
        startNewConversation,
        flightStrategy,
        setFlightStrategy,
        addCanvasInteractionMessage,
        hasRunDemoScript,
        setHasRunDemoScript,
    } = useSessionStore();

    const { addLog } = useAgentActivityStore();

    const [inputValue, setInputValue] = React.useState("");
    const [useFallback, setUseFallback] = React.useState(false);
    const [hasInitialQuerySent, setHasInitialQuerySent] = React.useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = React.useState(false);
    const messagesEndRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

    // Auto-typing effect state
    const [isAutoTyping, setIsAutoTyping] = React.useState(false);
    const [autoTypingComplete, setAutoTypingComplete] = React.useState(false);
    const AUTO_TYPE_TEXT = "I want to explore the mountains in Switzerland 🏔️";

    // Streaming animation state for demo
    // Default to no streaming so we don't show the hard-coded Alex/Zermatt script
    const [streamingMessageId, setStreamingMessageId] = React.useState<string | null>(null);
    const [displayedContent, setDisplayedContent] = React.useState<string>("");
    const [isStreaming, setIsStreaming] = React.useState(false);

    // Simulate agent activity on mount
    React.useEffect(() => {
        const destination = tripData?.destination || "Switzerland";

        // Initial session activity
        setTimeout(() => addLog({ agent: "session_manager", action: "Initializing new session", status: "start" }), 500);
        setTimeout(() => addLog({ agent: "session_manager", action: "Session created", status: "success", details: `user_${Date.now()}` }), 1000);
        setTimeout(() => addLog({ agent: "orchestrator", action: "Ready for user input", status: "info" }), 1500);

        // If there's trip data, simulate destination analysis
        if (tripData?.destination) {
            setTimeout(() => addLog({ agent: "orchestrator", action: `Analyzing destination: ${destination}`, status: "start" }), 2000);
            setTimeout(() => addLog({ agent: "destination_agent", action: "Fetching destination data", status: "start", details: destination }), 2500);
            setTimeout(() => addLog({ agent: "destination_agent", action: "Location verified", status: "success" }), 3000);
            setTimeout(() => addLog({ agent: "weather_agent", action: "Retrieving weather data", status: "start" }), 3200);
            setTimeout(() => addLog({ agent: "weather_agent", action: "Weather data loaded", status: "success", details: "clear skies" }), 3700);
            setTimeout(() => addLog({ agent: "activities_agent", action: "Loading popular activities", status: "start" }), 4000);
            setTimeout(() => addLog({ agent: "activities_agent", action: "Found 12 activities", status: "success" }), 4500);
            setTimeout(() => addLog({ agent: "orchestrator", action: "Generating response", status: "info" }), 5000);
        }
    }, [tripData, addLog]);

    // Scripted conversation state
    const [scriptStep, setScriptStep] = React.useState(-1);
    const [isScriptActive, setIsScriptActive] = React.useState(false);

    // Script definition
    const SCRIPTED_CONVERSATION = React.useMemo(() => {
        // Use dates from tripData if available, otherwise default to demo dates (Dec 25-31, 2025)
        const startDate = tripData?.startDate ? new Date(tripData.startDate) : new Date('2025-12-25');
        const endDate = tripData?.endDate ? new Date(tripData.endDate) : new Date('2025-12-31');
        
        const formatDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const formatLongDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        
        const dateRange = `${formatDate(startDate)} - ${formatDate(endDate)}`;
        const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        const finalRange = `${formatLongDate(startDate)} to ${formatLongDate(endDate)}, ${endDate.getFullYear()}`;

        return [
        {
            type: 'agent',
            content: `Welcome to your Switzerland adventure! 🇨🇭

I'm Digital Wingmen, your AI travel companion. I've got all the details for your trip:

📍 Destination: Switzerland
📅 Dates: ${dateRange} (${nights} nights)
👥 Travelers: 3 people

Alpine paradise with stunning lakes, charming old towns, scenic train journeys, and world-class adventure.. The top highlights include:
• Swiss Alps
• Lake Brienz & Thun
• Scenic Trains
• Chocolate & Cheese

I'm now helping you plan this amazing trip! On the right, you can select your flights, hotels, and activities. Feel free to ask me anything about Switzerland!`,
            id: 'script_welcome',
            delay: 500,
            author: 'place_agent'
        },
        {
            type: 'user',
            content: "Planning a trip to Switzerland in October 2026. Looking for mountains, lakes, and authentic experiences. Flying from Delhi.",
            delay: 1500
        },
        {
            type: 'agent',
            content: `Switzerland in October—what a wonderful choice! 🇨🇭

The Swiss Alps are stunning that time of year with golden autumn colors, crisp mountain air, and fewer crowds. Based on your preferences, I've highlighted some incredible experiences you could build your trip around:`,
            id: 'script_response_1',
            delay: 3000, // Thinking time extradelay
            author: 'place_agent'
        },
        {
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
• Trottibike descents through alpine meadows`,
            id: 'script_poi',
            delay: 3000, // 2 second delay after previous
            author: 'poi_agent'
        },
        {
            type: 'user',
            content: "❤️ Loved: Switzerland (Alps, Lakes, Adventures, Chocolate)",
            delay: 4000 // Reading time
        },
        {
            type: 'agent',
            content: `Excellent choices! 🎯✨

Switzerland it is! I'll plan you an amazing ${nights}-day adventure from ${finalRange}. Here's what you can expect:

• **Base camp in Münsingen** - Charming apartment near Bern
• **Lake cruises & mountain peaks** - Brienz, Harder Kulm, Schilthorn
• **Adventure activities** - First Cliff Walk, Trottibike, cascading waterfalls
• **City exploration** - Lucerne's bridges, Zurich's chocolate factory

Look at flights from Delhi and accommodations next?`,
            id: 'script_final',
            delay: 3000, // Thinking time
            author: 'place_agent'
        }
    ];
    }, [tripData]);

    // Start script on mount if tripData is present and script hasn't run yet
    React.useEffect(() => {
        if (tripData?.destination && !hasRunDemoScript) {
            // Clear existing messages to start fresh for the script
            useSessionStore.setState({ messages: [] });
            setIsScriptActive(true);
            setScriptStep(0);
            
            // Mark as run after a short delay to prevent Strict Mode double-invocation from locking it out
            // and to ensure we only count it as run if the component stays mounted
            const timer = setTimeout(() => {
                setHasRunDemoScript(true);
            }, 500);
            
            return () => clearTimeout(timer);
        }
    }, [tripData, hasRunDemoScript, setHasRunDemoScript]);

    // Handle Script Steps
    React.useEffect(() => {
        if (!isScriptActive || scriptStep < 0) return;
        
        // If script is finished (past the last step), ensure loading is off and stop
        if (scriptStep >= SCRIPTED_CONVERSATION.length) {
            useSessionStore.setState({ isLoading: false });
            return;
        }
        
        // If currently streaming an agent message, wait for it to finish
        if (streamingMessageId) return;

        const step = SCRIPTED_CONVERSATION[scriptStep];
        
        let isCancelled = false;

        const executeStep = async () => {
            if (step.type === 'user') {
                // User Step: Wait -> Type -> Submit
                useSessionStore.setState({ isLoading: false }); // Ensure no loading state during user input
                await new Promise(resolve => setTimeout(resolve, step.delay));
                if (isCancelled) return;
                
                // Typing animation
                let currentText = "";
                const fullText = step.content;
                const typeSpeed = 30; // ms per char
                
                for (let i = 0; i < fullText.length; i++) {
                    if (isCancelled) return;
                    await new Promise(resolve => setTimeout(resolve, typeSpeed));
                    currentText += fullText[i];
                    setInputValue(currentText);
                    
                    // Auto-scroll input to keep cursor visible
                    if (inputRef.current) {
                        inputRef.current.scrollLeft = inputRef.current.scrollWidth;
                    }
                }
                
                if (isCancelled) return;
                await new Promise(resolve => setTimeout(resolve, 500)); // Pause before sending
                
                if (isCancelled) return;
                // Submit
                const userMsg: ChatMessage = {
                    id: `user_${Date.now()}`,
                    type: 'user',
                    content: step.content,
                    timestamp: new Date(),
                };
                
                useSessionStore.setState(state => ({
                    messages: [...state.messages, userMsg]
                }));
                setInputValue("");
                
                // Move to next step
                setScriptStep(prev => prev + 1);
                
            } else {
                // Agent Step: Wait (Thinking) -> Stream
                // Show thinking state first (except for first welcome message which should appear fast)
                if (scriptStep > 0) {
                     useSessionStore.setState({ isLoading: true });
                }
                
                await new Promise(resolve => setTimeout(resolve, step.delay));
                if (isCancelled) return;
                
                useSessionStore.setState({ isLoading: false });
                
                const agentMsg: ChatMessage = {
                    id: step.id!,
                    type: 'agent',
                    content: step.content,
                    author: step.author,
                    timestamp: new Date(),
                };
                
                useSessionStore.setState(state => ({
                    messages: [...state.messages, agentMsg],
                    currentAgent: step.author || state.currentAgent // Update current agent for display
                }));
                
                // Trigger streaming
                setStreamingMessageId(step.id!);
                setIsStreaming(true);
            }
        };

        executeStep();

        return () => {
            isCancelled = true;
        };
    }, [scriptStep, isScriptActive, SCRIPTED_CONVERSATION, streamingMessageId]);

    // Advance script after streaming finishes
    const prevStreamingId = React.useRef<string | null>(null);
    React.useEffect(() => {
        if (isScriptActive && prevStreamingId.current && !streamingMessageId) {
            // Just finished streaming
            setScriptStep(prev => prev + 1);
        }
        prevStreamingId.current = streamingMessageId;
    }, [streamingMessageId, isScriptActive]);

    // Auto-typing effect for demo - starts after 3 second delay
    React.useEffect(() => {
        // Only run if no trip data (fresh landing from Start Planning)
        if (tripData?.destination || autoTypingComplete) return;

        // 3 second pause before starting to type
        const delayTimer = setTimeout(() => {
            setIsAutoTyping(true);
            let currentIndex = 0;

            const typeInterval = setInterval(() => {
                if (currentIndex < AUTO_TYPE_TEXT.length) {
                    currentIndex++;
                    setInputValue(AUTO_TYPE_TEXT.slice(0, currentIndex));
                } else {
                    clearInterval(typeInterval);
                    setIsAutoTyping(false);
                    setAutoTypingComplete(true);
                }
            }, 50); // Type one character every 50ms

            return () => clearInterval(typeInterval);
        }, 3000);

        return () => clearTimeout(delayTimer);
    }, [tripData, autoTypingComplete]);

    // Typewriter streaming effect for initial demo message
    React.useEffect(() => {
        if (!streamingMessageId) return;

        const targetMessage = messages.find(m => m.id === streamingMessageId);
        if (!targetMessage) return;

        const fullContent = targetMessage.content;
        let currentIndex = 0;

        const streamInterval = setInterval(() => {
            if (currentIndex < fullContent.length) {
                // Stream 2-5 characters at a time for natural effect
                const chunkSize = Math.floor(Math.random() * 4) + 2;
                currentIndex = Math.min(currentIndex + chunkSize, fullContent.length);
                setDisplayedContent(fullContent.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setStreamingMessageId(null);
                setIsStreaming(false);
            }
        }, 15); // Fast but visible streaming

        return () => clearInterval(streamInterval);
    }, [streamingMessageId, messages]);


    const handleFallbackMessage = React.useCallback((content: string) => {
        console.log('Sending fallback message:', content);
        // Store current message in local fallback mode
        // This simulates the session store behavior
        const userMsgId = `user_${Date.now()}`;
        const agentMsgId = `agent_${Date.now() + 1}`;

        // Add user message immediately
        useSessionStore.setState((state) => ({
            messages: [
                ...state.messages,
                {
                    id: userMsgId,
                    type: 'user' as const,
                    content,
                    timestamp: new Date(),
                },
            ],
        }));

        // Add agent response after a short delay
        setTimeout(() => {
            useSessionStore.setState((state) => ({
                messages: [
                    ...state.messages,
                    {
                        id: agentMsgId,
                        type: 'agent' as const,
                        content: "I'm currently in offline mode. Start the backend server with `adk api_server travel_concierge` to enable full AI capabilities. Here are some suggested options for you:",
                        author: 'fallback_agent',
                        timestamp: new Date(),
                    },
                ],
            }));
        }, 500);
    }, []);

    // Initialize session on mount
    React.useEffect(() => {
        const initializeSession = async () => {
            try {
                await initSession();
            } catch (error) {
                // Backend not available, use fallback mode
                console.log('Backend not available, switching to fallback mode');
                setUseFallback(true);
            }
        };
        initializeSession();
    }, [initSession]);

    // Send initial query when session is ready or fallback mode is active
    // Skip if we have tripData (contextual welcome handles this)
    React.useEffect(() => {
        // If we have tripData, the contextual welcome message already shows the trip details
        // No need to send the user query as a separate message
        if (tripData?.destination) {
            console.log('Skipping initialQuery - using contextual welcome instead');
            return;
        }

        console.log('Initial query effect:', { initialQuery, hasInitialQuerySent, isConnected, useFallback, error });

        // Wait a bit for the session initialization to complete
        const timer = setTimeout(() => {
            if (initialQuery && !hasInitialQuerySent) {
                // If backend is connected, use it; otherwise use fallback
                const shouldUseFallback = !isConnected || useFallback || error;

                console.log('Sending initial query:', initialQuery, 'using fallback:', shouldUseFallback);
                setHasInitialQuerySent(true);

                if (shouldUseFallback) {
                    handleFallbackMessage(initialQuery);
                } else {
                    sendMessage(initialQuery);
                }
            }
        }, 1000); // Give time for session init to complete

        return () => clearTimeout(timer);
    }, [initialQuery, hasInitialQuerySent, isConnected, useFallback, error, handleFallbackMessage, sendMessage, tripData]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Only scroll to bottom when new messages are added or streaming content updates
    React.useEffect(() => {
        // We now scroll during streaming too to keep the latest text visible
        scrollToBottom();
    }, [messages, streamingMessageId, displayedContent, isLoading]);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const messageContent = inputValue.trim();

        // Log agent activity for the message
        addLog({ agent: "user_interface", action: `User message received`, status: "info", details: messageContent.slice(0, 30) + "..." });

        setTimeout(() => addLog({ agent: "orchestrator", action: "Analyzing user intent", status: "start" }), 200);
        setTimeout(() => addLog({ agent: "intent_classifier", action: "Classifying query type", status: "start" }), 500);
        setTimeout(() => addLog({ agent: "intent_classifier", action: "Intent: travel_planning", status: "success" }), 900);
        setTimeout(() => addLog({ agent: "orchestrator", action: "Routing to destination_agent", status: "info" }), 1200);
        setTimeout(() => addLog({ agent: "destination_agent", action: "Processing request", status: "start" }), 1500);
        setTimeout(() => addLog({ agent: "knowledge_base", action: "Querying travel database", status: "start" }), 1800);
        setTimeout(() => addLog({ agent: "knowledge_base", action: "Retrieved 15 results", status: "success" }), 2300);
        setTimeout(() => addLog({ agent: "destination_agent", action: "Generating recommendations", status: "start" }), 2600);
        setTimeout(() => addLog({ agent: "destination_agent", action: "Response ready", status: "success" }), 3200);
        setTimeout(() => addLog({ agent: "orchestrator", action: "Delivering response to user", status: "info" }), 3500);

        if (useFallback) {
            // Fallback mode: simulate local responses
            handleFallbackMessage(messageContent);
        } else {
            // Real mode: use backend streaming
            await sendMessage(messageContent);
        }
        setInputValue("");
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // Generate contextual welcome message based on trip data
    const contextualWelcome = React.useMemo(() => {
        if (!tripData?.destination) return null;

        // Prefer a stable destination id from the route (e.g. "triglav"),
        // fall back to the human-readable destination name.
        const lookupKey = destinationId || tripData.destination;
        const destinationData = getDestinationData(lookupKey);
        const nights = tripData.startDate && tripData.endDate
            ? Math.ceil((new Date(tripData.endDate).getTime() - new Date(tripData.startDate).getTime()) / (1000 * 60 * 60 * 24))
            : 3;

        const formatDate = (dateStr: string) => {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        };

        const dateDisplay = tripData.startDate && tripData.endDate
            ? `${formatDate(tripData.startDate)} - ${formatDate(tripData.endDate)}`
            : 'your upcoming trip';

        return {
            id: 'contextual-welcome',
            type: 'agent' as const,
            content: `Welcome to your ${tripData.country || destinationData.country} adventure! ${tripData.emoji || destinationData.emoji}

I'm Digital Wingmen, your AI travel companion. I've got all the details for your trip:

📍 Destination: ${tripData.country || destinationData.country}
📅 Dates: ${dateDisplay} (${nights} nights)
👥 Travelers: ${tripData.travelers || 1} ${(tripData.travelers || 1) === 1 ? 'person' : 'people'}

${destinationData.description}. The top highlights include:
${destinationData.highlights.map(h => `• ${h}`).join('\n')}

I'm now helping you plan this amazing trip! On the right, you can select your flights, hotels, and activities. Feel free to ask me anything about ${tripData.destination}!`,
            author: 'place_agent',
            timestamp: new Date(),
        };
    }, [tripData, destinationId]);

    // Convert session store messages + optional Vibe Check history to display format
    const displayMessages = React.useMemo(() => {
        // Map any Vibe Check history into ChatMessage shapes so the Trip Studio
        // chat shows what happened earlier on the Vibe Check canvas.
        const vibeMessages: ChatMessage[] = (vibeChatHistory || []).map((msg, index) => ({
            id: `vibe-${index}`,
            type: msg.type,
            content: msg.content,
            author: msg.type === "agent" ? "Digital Wingmen" : undefined,
            timestamp: new Date(),
        }));

        // Always strip out the hard-coded Alex demo conversation so
        // new trips (e.g. Dolomites) don't show the Switzerland script.
        const nonDemoMessages = messages.filter(
            (m) => !m.id.startsWith("alex_")
        );

        // If we have a contextual welcome with trip data, always show it first
        if (contextualWelcome && !isScriptActive) {
            // Only keep actual user interactions (and any future non-demo system messages)
            const userMessages = nonDemoMessages.filter(
                (m) => !m.id.startsWith("contextual-")
            );
            // Show Vibe Check history first, then the contextual welcome for this trip,
            // then any ongoing conversation messages.
            return [...vibeMessages, contextualWelcome, ...userMessages];
        }

        // No trip data - use existing messages or fallback
        if (nonDemoMessages.length > 0 || vibeMessages.length > 0) {
            return [...vibeMessages, ...nonDemoMessages];
        }

        return useFallback ? [
            {
                id: "welcome",
                type: "agent" as const,
                content: "Welcome to Digital Wingmen! I'm in offline mode. Start the backend to enable full AI travel planning capabilities.",
                author: "Digital Wingmen",
                timestamp: new Date(),
            },
        ] : [];
    }, [messages, useFallback, contextualWelcome, vibeChatHistory]);

    return (
        <div className="flex h-full flex-col bg-canvas-base border-r border-white/5">
            {/* Header */}
            <div className="flex h-14 items-center justify-between border-b border-white/5 px-4 flex-shrink-0">
                <div className="flex items-center gap-2">
                    <Sparkle className="h-4 w-4 text-brand-indigo" weight="fill" />
                    <span className="font-semibold text-base text-text-primary">Digital Wingmen AI</span>
                    {currentAgent && <AgentBadge agentName={currentAgent} />}
                </div>

                {/* Action Buttons & Connection Status */}
                <div className="flex items-center gap-1">
                    {/* Travel History Button */}
                    <button
                        onClick={() => setIsHistoryOpen(true)}
                        className="p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-brand-indigo transition-colors"
                        title="Travel History"
                    >
                        <ClockCounterClockwise className="h-4 w-4" />
                    </button>

                    {/* New Conversation Button */}
                    <button
                        onClick={startNewConversation}
                        className="p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-emerald-400 transition-colors"
                        title="New Conversation"
                    >
                        <Plus className="h-4 w-4" weight="bold" />
                    </button>

                    {/* Clear Chat Button */}
                    <button
                        onClick={clearMessages}
                        disabled={messages.length === 0}
                        className={cn(
                            "p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-red-400 transition-colors",
                            messages.length === 0 && "opacity-30 cursor-not-allowed hover:text-text-secondary"
                        )}
                        title="Clear Chat"
                    >
                        <Trash className="h-4 w-4" />
                    </button>

                    {/* Divider */}
                    <div className="w-px h-4 bg-white/10 mx-1" />

                    {/* Connection Status */}
                    {useFallback ? (
                        <div className="flex items-center gap-1.5 text-amber-400 text-xs">
                            <WifiSlash className="h-3.5 w-3.5" />
                            <span>Offline</span>
                        </div>
                    ) : isConnected ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 text-xs">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Connected</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 text-sky-400 text-xs">
                            <Sparkle className="h-3.5 w-3.5" weight="fill" />
                            <span>Demo</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Error Banner */}
            {error && (
                <div className="px-4 py-2 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2 text-red-400 text-xs">
                    <Warning className="h-4 w-4" />
                    <span>{error}</span>
                </div>
            )}

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin-left">
                {displayMessages.map((message) => (
                    <div key={message.id}>
                        {message.type === "user" ? (
                            /* User Message */
                            <div className="flex items-end justify-end">
                                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-canvas-highlight px-4 py-3 text-base text-text-primary">
                                    {message.content}
                                </div>
                            </div>
                        ) : (
                            /* AI Message */
                            <div className="flex flex-col items-start gap-2">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="h-6 w-6 rounded-full bg-magic-gradient flex items-center justify-center">
                                        <Sparkle className="h-3 w-3 text-white" weight="fill" />
                                    </div>
                                    <span className="text-sm font-medium text-text-secondary">
                                        {message.author ? formatAgentName(message.author) : 'Digital Wingmen'}
                                    </span>
                                </div>

                                <div className="max-w-[90%] space-y-4">
                                    <p className="text-base text-text-primary leading-relaxed whitespace-pre-wrap">
                                        {message.id === streamingMessageId ? (
                                            <>
                                                {stripMarkdownBold(displayedContent)}
                                                <span className="inline-block w-2 h-4 ml-0.5 bg-brand-indigo animate-pulse" />
                                            </>
                                        ) : stripMarkdownBold(message.content)}
                                    </p>

                                    {/* Show fallback suggestions in offline mode */}
                                    {useFallback && message.id.includes('agent') && (
                                        <div className="grid gap-3">
                                            {FALLBACK_SUGGESTIONS.map((item) => (
                                                <DraggableMiniCard key={item.id} data={item} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {/* Typing Indicator */}
                {isLoading && (
                    <div className="flex flex-col items-start gap-2 animate-in fade-in duration-300">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-6 w-6 rounded-full bg-magic-gradient flex items-center justify-center relative overflow-hidden">
                                <Sparkle className="h-3 w-3 text-white animate-spin-slow relative z-10" weight="fill" />
                                <div className="absolute inset-0 bg-white/20 animate-pulse" />
                            </div>
                            <span className="text-sm font-medium text-text-secondary animate-pulse">
                                {getThinkingText(currentAgent)}
                            </span>
                        </div>
                        {/* Shimmer line instead of dots for a cleaner look */}
                        <div className="h-1 w-24 bg-gradient-to-r from-transparent via-brand-indigo/50 to-transparent animate-shimmer rounded-full" />
                    </div>
                )}


                <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="p-4 border-t border-white/5 bg-canvas-base flex-shrink-0">
                <div className="relative">
                    <Input
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => !isAutoTyping && !isScriptActive && setInputValue(e.target.value)}
                        onKeyDown={handleKeyPress}
                        disabled={isLoading}
                        readOnly={isAutoTyping || (isScriptActive && SCRIPTED_CONVERSATION[scriptStep]?.type === 'user')}
                        className={cn(
                            "pr-12 py-6 bg-canvas-surface border-white/5 focus-visible:ring-1",
                            isLoading && "opacity-50 cursor-not-allowed",
                            (isAutoTyping || (isScriptActive && SCRIPTED_CONVERSATION[scriptStep]?.type === 'user')) && "caret-brand-indigo"
                        )}
                        placeholder={isLoading ? getThinkingText(currentAgent) : "Ask about destinations, flights, hotels..."}
                    />
                    <Button
                        size="icon"
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isLoading}
                        className={cn(
                            "absolute right-2 top-1.5 h-9 w-9 bg-transparent hover:bg-canvas-highlight text-brand-indigo transition-all",
                            (!inputValue.trim() || isLoading) && "opacity-30 cursor-not-allowed"
                        )}
                    >
                        <PaperPlaneRight size={18} weight="fill" />
                    </Button>
                </div>
            </div>

            {/* Travel History Panel */}
            <TravelHistoryPanel
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
            />
        </div>
    );
}

/**
 * Format agent name for display
 */
function formatAgentName(agentName: string): string {
    return agentName
        .replace(/_agent$/, '')
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

/**
 * Get contextual thinking text based on agent
 */
function getThinkingText(agentName?: string | null): string {
    if (!agentName) return "Thinking...";
    
    switch (agentName) {
        case 'place_agent':
            return "Curating destinations...";
        case 'poi_agent':
            return "Discovering attractions...";
        case 'flight_search_agent':
            return "Searching for flights...";
        case 'hotel_search_agent':
            return "Finding accommodations...";
        case 'itinerary_agent':
            return "Building your itinerary...";
        case 'weather_agent':
            return "Checking forecast...";
        case 'activities_agent':
            return "Finding experiences...";
        default:
            return "Thinking...";
    }
}

/**
 * Strip markdown bold formatting (**text**) from content
 */
function stripMarkdownBold(content: string): string {
    return content.replace(/\*\*(.*?)\*\*/g, '$1');
}
