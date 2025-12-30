"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkle, Heart, CheckCircle, ArrowRight, Calendar as CalendarIcon, Users, User, Plus, Trash, ClockCounterClockwise, PaperPlaneRight, CaretDown, CaretUp, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { SwipeCard, SwipeCardData, SwipeButtons } from "./swipe-card";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAgentActivityStore } from "@/stores/agent-activity-store";
import { useVibeCheckStore } from "@/stores/vibe-check-store";
import { useTripStore } from "@/stores/trip-store";

// Default destination cards for the demo (European countries with Alpine highlights)
const DEFAULT_DESTINATIONS: SwipeCardData[] = [
    {
        id: "switzerland",
        name: "Switzerland",
        country: "Switzerland",
        emoji: "🇨🇭",
        image: "/zermatt.jpg",
        description: "Alpine paradise with stunning lakes, charming old towns, scenic train journeys, and world-class adventure. Home to the Matterhorn and legendary Swiss hospitality.",
        highlights: ["Swiss Alps", "Lake Brienz & Thun", "Scenic Trains", "Chocolate & Cheese"],
        rating: 4.9,
    },
    {
        id: "italy",
        name: "Italy",
        country: "Italy",
        emoji: "🇮🇹",
        image: "/banff.webp",
        description: "From the Dolomites to the Amalfi Coast—world-class cuisine, art, and alpine adventures await. UNESCO World Heritage peaks with dramatic limestone spires.",
        highlights: ["Dolomite Peaks", "Italian Cuisine", "Historic Cities", "Via Ferrata"],
        rating: 4.8,
    },
    {
        id: "france",
        name: "France",
        country: "France",
        emoji: "🇫🇷",
        image: "/Reykjavik.jpeg",
        description: "From Mont Blanc to the Riviera—legendary cuisine, culture, and alpine adventures. Chamonix offers dramatic peaks, cable cars, and year-round adventure sports.",
        highlights: ["Mont Blanc", "French Alps", "Art & Culture", "Alpine Town"],
        rating: 4.9,
    },
    {
        id: "austria",
        name: "Austria",
        country: "Austria",
        emoji: "🇦🇹",
        image: "/kyoto.jpg",
        description: "Imperial history meets alpine adventure in the heart of Europe. Tyrolean cities ringed by snow-capped peaks, blending medieval charm with mountain access.",
        highlights: ["Tyrolean Alps", "Vienna & Salzburg", "Sound of Music Country", "Ski & City"],
        rating: 4.7,
    },
    {
        id: "spain",
        name: "Spain",
        country: "Spain",
        emoji: "🇪🇸",
        image: "/barcelona.jpeg",
        description: "Wild mountain passes, emerald valleys, and charming stone villages in the Pyrenees. Perfect for scenic drives, hikes, and authentic Spanish cuisine.",
        highlights: ["Pyrenees Mountains", "Scenic Passes", "Stone Villages", "Wild Valleys"],
        rating: 4.7,
    },
    {
        id: "slovenia",
        name: "Slovenia",
        country: "Slovenia",
        emoji: "🇸🇮",
        image: "/costarica.jpg",
        description: "Julian Alps at their finest—turquoise rivers, limestone peaks, and alpine lakes like Bled and Bohinj within reach. Triglav National Park awaits.",
        highlights: ["Julian Alps", "Soča River", "Lake Bled & Bohinj", "Triglav National Park"],
        rating: 4.8,
    },
    {
        id: "norway",
        name: "Norway",
        country: "Norway",
        emoji: "🇳🇴",
        image: "/cape-town.jpg",
        description: "Dramatic fjords, Arctic archipelagos, fishing villages, and aurora potential in shoulder seasons. Lofoten Islands offer sharp peaks dropping into fjords.",
        highlights: ["Fjords", "Northern Lights", "Midnight Sun", "Fishing Villages"],
        rating: 4.9,
    },
];


// Morocco destination cards
const MOROCCO_DESTINATIONS: SwipeCardData[] = [
    {
        id: "marrakech",
        name: "Marrakech",
        country: "Morocco",
        emoji: "🇲🇦",
        image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
        description: "Vibrant imperial city with bustling souks, stunning palaces, and the iconic Jemaa el-Fnaa square. Experience authentic Moroccan culture, architecture, and cuisine.",
        highlights: ["Historic Medina", "Jemaa el-Fnaa", "Palaces & Gardens"],
        rating: 4.8,
    },
    {
        id: "fez",
        name: "Fez",
        country: "Morocco",
        emoji: "🇲🇦",
        image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80",
        description: "Ancient medina with labyrinthine alleys, traditional tanneries, and rich Islamic heritage. The cultural and spiritual heart of Morocco.",
        highlights: ["Ancient Medina", "Tanneries", "Islamic Heritage"],
        rating: 4.7,
    },
    {
        id: "chefchaouen",
        name: "Chefchaouen",
        country: "Morocco",
        emoji: "🇲🇦",
        image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80",
        description: "The Blue Pearl of Morocco. A stunning mountain town painted entirely in shades of blue, offering peaceful streets, artisan shops, and breathtaking views.",
        highlights: ["Blue City", "Mountain Views", "Artisan Shops"],
        rating: 4.9,
    },
    {
        id: "sahara-desert",
        name: "Sahara Desert",
        country: "Morocco",
        emoji: "🏜️",
        image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=800&q=80",
        description: "Experience the magic of the world's largest hot desert. Camel treks, stargazing, and overnight stays in luxury desert camps under the stars.",
        highlights: ["Camel Treks", "Stargazing", "Desert Camps"],
        rating: 4.9,
    },
    {
        id: "casablanca",
        name: "Casablanca",
        country: "Morocco",
        emoji: "🇲🇦",
        image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80",
        description: "Modern coastal city blending French colonial architecture with contemporary Moroccan culture. Home to the magnificent Hassan II Mosque.",
        highlights: ["Hassan II Mosque", "Coastal Views", "Modern Culture"],
        rating: 4.6,
    },
    {
        id: "atlas-mountains",
        name: "Atlas Mountains",
        country: "Morocco",
        emoji: "⛰️",
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
        description: "Majestic mountain range offering hiking, Berber villages, and stunning landscapes. Perfect for adventure seekers and nature lovers.",
        highlights: ["Hiking Trails", "Berber Villages", "Scenic Views"],
        rating: 4.8,
    },
];

// Function to get destination-specific cards based on selected destination
function getDestinationsForCountry(destination: string | null): SwipeCardData[] {
    if (!destination) {
        return DEFAULT_DESTINATIONS;
    }

    const destinationLower = destination.toLowerCase();

    if (destinationLower.includes("morocco") || destinationLower === "morocco") {
        return MOROCCO_DESTINATIONS;
    }

    // Default to European mountains if no specific match
    return DEFAULT_DESTINATIONS;
}

// User's streaming message
const USER_MESSAGE = "I need a break. Thinking mountains, maybe Europe, around October. Budget is flexible but value-focused.";

// Agent's intro response
const AGENT_INTRO = `Perfect timing! 🏔️ October is ideal for European mountain escapes - crisp air, golden larches, and fewer crowds.

Based on your preferences, I've curated a set of stunning destinations. Browse the options and choose the ones that feel right for this trip:`;

// Props interface
interface HomepageSwipeDemoProps {
    dateRange: { start: string; end: string };
    travelers: number;
    tripType?: string | null;
    selectedDestination?: {
        destination: string;
        country: string;
        emoji: string;
        month: string;
        query: string;
    } | null;
}

export function HomepageSwipeDemo({ dateRange, travelers, tripType, selectedDestination }: HomepageSwipeDemoProps) {
    // Message content constants
    const GREETING_MESSAGE = "Hi, I'm Digital Wingmen AI, your personal travel assistant. Tell me where you'd like to go, and I'll help you plan your trip step by step, from departure to return.";
    const FOLLOWUP_MESSAGE = "To tailor recommendations, share your travel details:\n• Dates: trip start and end\n• Travelers: how many people are going\n• Trip vibe: Anniversary, Family vacation, Honeymoon, friends trip, or something else\n\nYou can use the filters above or just tell me here and I'll set them for you.";
    const EXPLORE_PROMPT_MESSAGE = "Take a look at the trending destinations on the right — you can explore them to get inspired! 🌍\n\nOr if you already have somewhere in mind, just tell me and I'll help you plan.";

    const router = useRouter();
    const { logs, isVisible: isAgentVisible, toggleVisibility } = useAgentActivityStore();

    // Store access
    const {
        likedCards, setLikedCards,
        skippedCards, setSkippedCards,
        cards, setCards,
        userMessages, setUserMessages,
        userInput, setUserInput,
        currentContextId, setCurrentContextId,
        isGreetingComplete, setGreetingComplete,
        isFollowupComplete, setFollowupComplete,
        isSelectionAckComplete, setSelectionAckComplete,
        isExplorePromptComplete, setExplorePromptComplete,
        hasAutoTyped, setHasAutoTyped,
        isAgentFollowupComplete, setAgentFollowupComplete,
        areCardsVisible, setCardsVisible,
        resetVibeCheck
    } = useVibeCheckStore();

    // Get destination-specific cards based on selected destination
    const DESTINATIONS = React.useMemo(() => {
        return getDestinationsForCountry(selectedDestination?.destination || null);
    }, [selectedDestination?.destination]);

    // Initialize/Reset store if context changes
    React.useEffect(() => {
        const contextId = selectedDestination?.destination || 'default';

        // If context changed or store is empty/invalid, reset and initialize
        if (currentContextId !== contextId || cards.length === 0 && !likedCards.length && !skippedCards.length) {
            // Only reset if we are actually changing context, not just refreshing on same context
            // But how do distinguish refresh vs new? currentContextId is persisted.
            // If persisted ID != current ID, then it's a change.
            if (currentContextId !== contextId) {
                resetVibeCheck();
                setCurrentContextId(contextId);
                setCards([...DESTINATIONS].reverse());
            } else if (cards.length === 0 && !likedCards.length && !skippedCards.length) {
                // Case where we are in same context but cards are gone (maybe manual clear?)
                setCards([...DESTINATIONS].reverse());
            }
        }
    }, [DESTINATIONS, currentContextId, selectedDestination?.destination, resetVibeCheck, setCurrentContextId, setCards, likedCards.length, skippedCards.length]);



    // Streaming animation state
    const [isGreetingStreaming, setIsGreetingStreaming] = React.useState(!isGreetingComplete);
    const [displayedGreeting, setDisplayedGreeting] = React.useState(isGreetingComplete ? GREETING_MESSAGE : "");

    const [showFollowup, setShowFollowup] = React.useState(isGreetingComplete);
    const [isFollowupStreaming, setIsFollowupStreaming] = React.useState(!isFollowupComplete && isGreetingComplete);
    const [displayedFollowup, setDisplayedFollowup] = React.useState(isFollowupComplete ? FOLLOWUP_MESSAGE : "");

    // Existing streaming state (unused but kept for compatibility)
    const [isUserStreaming, setIsUserStreaming] = React.useState(true);
    const [displayedUserMessage, setDisplayedUserMessage] = React.useState("");
    const [showAgentResponse, setShowAgentResponse] = React.useState(false);
    const [isAgentStreaming, setIsAgentStreaming] = React.useState(false);
    const [displayedAgentMessage, setDisplayedAgentMessage] = React.useState("");
    const [showCards, setShowCards] = React.useState(areCardsVisible);

    // Cards are now managed by store, but we keep local animation state
    // Effect for cards initialization is handled above

    const [showResults, setShowResults] = React.useState(false);
    const [exitingCardId, setExitingCardId] = React.useState<string | null>(null);
    const [exitDirection, setExitDirection] = React.useState<"left" | "right" | null>(null);

    // Trending destinations for Vibe Check canvas (use local public images)
    const TRENDING = [
        {
            id: "tokyo",
            name: "Tokyo",
            country: "Japan",
            image: "/tokyo.jpg",
        },
        {
            id: "bali",
            name: "Bali",
            country: "Indonesia",
            image: "/bali.jpeg",
        },
        {
            id: "banff",
            name: "Banff",
            country: "Canada",
            image: "/banff.webp",
        },
        {
            id: "barcelona",
            name: "Barcelona",
            country: "Spain",
            image: "/barcelona.jpeg",
        },
        {
            id: "capetown",
            name: "Cape Town",
            country: "South Africa",
            image: "/cape-town.jpg",
        },
        {
            id: "kyoto",
            name: "Kyoto",
            country: "Japan",
            image: "/kyoto.jpg",
        },
        {
            id: "reykjavik",
            name: "Reykjavik",
            country: "Iceland",
            image: "/Reykjavik.jpeg",
        },
        {
            id: "marrakech",
            name: "Marrakech",
            country: "Morocco",
            image: "/marrakech.jpg",
        },
        {
            id: "switzerland",
            name: "Switzerland",
            country: "Switzerland",
            image: "/zermatt.jpg",
        },
        {
            id: "costarica",
            name: "Costa Rica",
            country: "Costa Rica",
            image: "/costarica.jpg",
        },
    ];
    const TRENDING_FILTERED = TRENDING.filter((d) => ![
        "santorini",
        "dubai",
        "queenstown",
        "rome",
        "newyork",
    ].includes(d.id));

    // Helper to reconstruct ack message
    const getSelectionAckMessage = React.useCallback(() => {
        const dateText = dateRange?.start && dateRange?.end
            ? `${dateRange.start} to ${dateRange.end}`
            : "your selected dates";
        const travelersText = `${travelers} ${travelers === 1 ? 'traveler' : 'travelers'}`;
        const typeText = tripType || 'Leisure';
        return `Great! I've noted your details: ${dateText}, ${travelersText}, ${typeText}.\nWhere would you like to go next? I'm happy to help plan it.`;
    }, [dateRange, travelers, tripType]);

    // Show a one-time acknowledgement message when all details are set
    const [showSelectionAck, setShowSelectionAck] = React.useState(isSelectionAckComplete);
    const [isSelectionAckStreaming, setIsSelectionAckStreaming] = React.useState(false); // Logic handles trigger
    const [displayedSelectionAck, setDisplayedSelectionAck] = React.useState(isSelectionAckComplete ? getSelectionAckMessage() : "");

    // Explore prompt message - appears after selection ack
    const [showExplorePrompt, setShowExplorePrompt] = React.useState(isExplorePromptComplete);
    const [isExplorePromptStreaming, setIsExplorePromptStreaming] = React.useState(false);
    const [displayedExplorePrompt, setDisplayedExplorePrompt] = React.useState(isExplorePromptComplete ? EXPLORE_PROMPT_MESSAGE : "");

    const [isAutoTyping, setIsAutoTyping] = React.useState(false);
    // hasAutoTyped is from store

    const [showAgentFollowup, setShowAgentFollowup] = React.useState(isAgentFollowupComplete);
    const [isAgentFollowupStreaming, setIsAgentFollowupStreaming] = React.useState(false);
    const [displayedAgentFollowup, setDisplayedAgentFollowup] = React.useState(isAgentFollowupComplete ? AGENT_INTRO : "");
    const [showGeneratingAnimation, setShowGeneratingAnimation] = React.useState(false);

    // userInput and userMessages from store


    // Carousel state for Curated Picks
    const [curatedRotation, setCuratedRotation] = React.useState(0);
    const [curatedCarouselIndex, setCuratedCarouselIndex] = React.useState(0);
    const [animatingLikeId, setAnimatingLikeId] = React.useState<string | null>(null);
    
    // Constants for Curated Picks 3D Carousel
    const CARD_WIDTH = 380;
    const CARD_GAP = 40; 
    const CAROUSEL_PERSPECTIVE = 1200;

    // Use a fixed radius for full deck to match original design
    // Increased to 540 to ensure gap visibility with faceCorrection rotation
    const FIXED_RADIUS = 540; 

    // Helper to calculate radius that maintains constant gap spacing as count decreases
    const getOptimalRadius = (count: number) => {
        return FIXED_RADIUS;
    };

    const [carouselRotation, setCarouselRotation] = React.useState(0);
    const [isCarouselDragging, setIsCarouselDragging] = React.useState(false);
    const carouselDragStartX = React.useRef(0);
    const carouselStartRotation = React.useRef(0);

    // Ref for auto-scrolling chat messages container
    const messagesContainerRef = React.useRef<HTMLDivElement>(null);
    // Ref to track if auto-typed message has been submitted (prevents loop)
    const hasAutoSubmittedRef = React.useRef(false);
    // Ref for the scrollable card container (right panel)
    const cardContainerRef = React.useRef<HTMLDivElement>(null);
    // Ref for the "Start Planning" button section
    const startPlanningRef = React.useRef<HTMLDivElement>(null);

    // Auto-scroll chatbox to bottom when new content appears
    React.useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) {
            // During streaming, use instant scroll to follow content in real-time
            // For completed messages, use smooth scroll
            const isStreaming = isGreetingStreaming || isFollowupStreaming ||
                isSelectionAckStreaming || isExplorePromptStreaming ||
                isAutoTyping || isAgentFollowupStreaming;

            if (isStreaming) {
                // Instant scroll during streaming to follow content
                container.scrollTop = container.scrollHeight;
            } else {
                // Smooth scroll when message completes or generating animation appears
                container.scrollTo({
                    top: container.scrollHeight,
                    behavior: 'smooth'
                });
            }
        }
    }, [
        displayedGreeting,
        displayedFollowup,
        displayedSelectionAck,
        displayedExplorePrompt,
        displayedAgentFollowup,
        userMessages,
        userInput,
        isGreetingStreaming,
        isFollowupStreaming,
        isSelectionAckStreaming,
        isExplorePromptStreaming,
        isAutoTyping,
        isAgentFollowupStreaming,
        showGeneratingAnimation,
    ]);

    // Continuous auto-scroll during streaming for smoother following
    React.useEffect(() => {
        const isStreaming = isGreetingStreaming || isFollowupStreaming ||
            isSelectionAckStreaming || isExplorePromptStreaming ||
            isAutoTyping || isAgentFollowupStreaming;

        if (!isStreaming) return;

        const interval = setInterval(() => {
            const container = messagesContainerRef.current;
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }, 50); // Update every 50ms during streaming

        return () => clearInterval(interval);
    }, [isGreetingStreaming, isFollowupStreaming, isSelectionAckStreaming,
        isExplorePromptStreaming, isAutoTyping, isAgentFollowupStreaming]);

    // Auto-rotate carousel slowly when not dragging
    React.useEffect(() => {
        if (isCarouselDragging || showAgentFollowup) return;
        const interval = setInterval(() => {
            setCarouselRotation(prev => prev + 0.15);
        }, 50);
        return () => clearInterval(interval);
    }, [isCarouselDragging, showAgentFollowup]);

    // Stream the greeting message on mount
    React.useEffect(() => {
        if (!isGreetingStreaming || isGreetingComplete) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < GREETING_MESSAGE.length) {
                const chunkSize = Math.floor(Math.random() * 4) + 3; // 3-6 chars at a time
                currentIndex = Math.min(currentIndex + chunkSize, GREETING_MESSAGE.length);
                setDisplayedGreeting(GREETING_MESSAGE.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsGreetingStreaming(false);
                setGreetingComplete(true);
                // Show followup message after greeting completes
                setTimeout(() => {
                    setShowFollowup(true);
                    setIsFollowupStreaming(true);
                }, 500);
            }
        }, 20);

        return () => clearInterval(streamInterval);
    }, [isGreetingStreaming, GREETING_MESSAGE, isGreetingComplete, setGreetingComplete]);

    // Stream the followup message
    React.useEffect(() => {
        if (!isFollowupStreaming || isFollowupComplete) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < FOLLOWUP_MESSAGE.length) {
                const chunkSize = Math.floor(Math.random() * 4) + 3;
                currentIndex = Math.min(currentIndex + chunkSize, FOLLOWUP_MESSAGE.length);
                setDisplayedFollowup(FOLLOWUP_MESSAGE.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsFollowupStreaming(false);
                setFollowupComplete(true);
            }
        }, 15);

        return () => clearInterval(streamInterval);
    }, [isFollowupStreaming, FOLLOWUP_MESSAGE, isFollowupComplete, setFollowupComplete]);

    // Trigger selection acknowledgement streaming when all details are set
    React.useEffect(() => {
        const hasDates = Boolean(dateRange?.start && dateRange?.end);
        const hasTravelers = Number(travelers) > 0;
        const hasTripType = Boolean(tripType);

        // If already complete, don't re-trigger streaming
        if (!showSelectionAck && hasDates && hasTravelers && hasTripType && !isSelectionAckComplete) {
            setShowSelectionAck(true);
            setIsSelectionAckStreaming(true);
        }
    }, [dateRange?.start, dateRange?.end, travelers, tripType, showSelectionAck, isSelectionAckComplete]);

    // Stream the selection acknowledgement message
    React.useEffect(() => {
        if (!isSelectionAckStreaming || isSelectionAckComplete) return;

        const fullMessage = getSelectionAckMessage();

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < fullMessage.length) {
                const chunkSize = Math.floor(Math.random() * 4) + 3;
                currentIndex = Math.min(currentIndex + chunkSize, fullMessage.length);
                setDisplayedSelectionAck(fullMessage.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsSelectionAckStreaming(false);
                setSelectionAckComplete(true);
            }
        }, 20);

        return () => clearInterval(streamInterval);
    }, [isSelectionAckStreaming, isSelectionAckComplete, setSelectionAckComplete, getSelectionAckMessage]);

    // After the selection acknowledgement finishes streaming, show the explore prompt
    React.useEffect(() => {
        // If explore prompt is already done, don't trigger it again
        if (showSelectionAck && !isSelectionAckStreaming && displayedSelectionAck && !showExplorePrompt && !isExplorePromptComplete) {
            const t = setTimeout(() => {
                setShowExplorePrompt(true);
                setIsExplorePromptStreaming(true);
            }, 800);
            return () => clearTimeout(t);
        }
    }, [showSelectionAck, isSelectionAckStreaming, displayedSelectionAck, showExplorePrompt, isExplorePromptComplete]);

    // Stream the explore prompt message
    React.useEffect(() => {
        if (!isExplorePromptStreaming || isExplorePromptComplete) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < EXPLORE_PROMPT_MESSAGE.length) {
                const chunkSize = Math.floor(Math.random() * 4) + 3;
                currentIndex = Math.min(currentIndex + chunkSize, EXPLORE_PROMPT_MESSAGE.length);
                setDisplayedExplorePrompt(EXPLORE_PROMPT_MESSAGE.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsExplorePromptStreaming(false);
                setExplorePromptComplete(true);
            }
        }, 20);

        return () => clearInterval(streamInterval);
    }, [isExplorePromptStreaming, EXPLORE_PROMPT_MESSAGE, isExplorePromptComplete, setExplorePromptComplete]);

    // Handle send function - defined early so it can be used in auto-typing effect
    const handleSend = React.useCallback(() => {
        const text = userInput.trim();
        if (!text) return;
        setUserMessages((prev) => [...prev, text]);
        setUserInput("");
    }, [userInput]);

    // After the explore prompt finishes streaming, start typing into the input field
    React.useEffect(() => {
        if (showExplorePrompt && !isExplorePromptStreaming && displayedExplorePrompt === EXPLORE_PROMPT_MESSAGE && !isAutoTyping && !hasAutoTyped) {
            const t = setTimeout(() => {
                setIsAutoTyping(true);
            }, 2000);
            return () => clearTimeout(t);
        }
    }, [showExplorePrompt, isExplorePromptStreaming, displayedExplorePrompt, EXPLORE_PROMPT_MESSAGE, isAutoTyping, hasAutoTyped]);

    // Type the user message into the input field character by character
    React.useEffect(() => {
        if (!isAutoTyping || hasAutoTyped || hasAutoSubmittedRef.current) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < USER_MESSAGE.length) {
                const chunkSize = Math.floor(Math.random() * 3) + 2; // 2-4 chars at a time
                currentIndex = Math.min(currentIndex + chunkSize, USER_MESSAGE.length);
                setUserInput(USER_MESSAGE.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsAutoTyping(false);
                setHasAutoTyped(true);
                // After typing completes, wait a moment then auto-submit (only once)
                if (!hasAutoSubmittedRef.current) {
                    hasAutoSubmittedRef.current = true;
                    setTimeout(() => {
                        const text = USER_MESSAGE.trim();
                        if (text) {
                            setUserMessages((prev) => {
                                // Prevent duplicate messages
                                if (prev.includes(text)) {
                                    return prev;
                                }
                                return [...prev, text];
                            });
                            setUserInput("");
                        }
                    }, 500);
                }
            }
        }, 30); // typing speed

        return () => clearInterval(streamInterval);
    }, [isAutoTyping, hasAutoTyped, setHasAutoTyped, setUserInput, setUserMessages]);

    // After the user message is sent, show generating animation then delayed Digital Wingmen follow-up message
    React.useEffect(() => {
        // Check if the user message has been added to userMessages (meaning it was sent)
        if (!isAutoTyping && userMessages.length > 0 && userMessages[userMessages.length - 1] === USER_MESSAGE && !showAgentFollowup && !isAgentFollowupComplete) {
            // Show generating animation immediately
            setShowGeneratingAnimation(true);
            
            // After delay, hide animation and show agent response
            const t = setTimeout(() => {
                setShowGeneratingAnimation(false);
                setShowAgentFollowup(true);
                setIsAgentFollowupStreaming(true);
            }, 4000);
            return () => clearTimeout(t);
        }
    }, [isAutoTyping, userMessages, showAgentFollowup, isAgentFollowupComplete]);

    // Stream the agent followup message (AGENT_INTRO)
    React.useEffect(() => {
        if (!isAgentFollowupStreaming || isAgentFollowupComplete) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < AGENT_INTRO.length) {
                const chunkSize = Math.floor(Math.random() * 4) + 3;
                currentIndex = Math.min(currentIndex + chunkSize, AGENT_INTRO.length);
                setDisplayedAgentFollowup(AGENT_INTRO.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsAgentFollowupStreaming(false);
                setAgentFollowupComplete(true);
            }
        }, 15);

        return () => clearInterval(streamInterval);
    }, [isAgentFollowupStreaming, isAgentFollowupComplete, setAgentFollowupComplete]);

    // Check if trip details are complete.
    // We now require all three filters: dates, travelers, AND trip type.
    const isTripDetailsComplete = Boolean(dateRange.start) && Boolean(dateRange.end) && travelers > 0 && Boolean(tripType);

    // Stream user message
    React.useEffect(() => {
        if (!isUserStreaming) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < USER_MESSAGE.length) {
                const chunkSize = Math.floor(Math.random() * 3) + 2;
                currentIndex = Math.min(currentIndex + chunkSize, USER_MESSAGE.length);
                setDisplayedUserMessage(USER_MESSAGE.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsUserStreaming(false);
                // Show agent response after a short delay
                setTimeout(() => {
                    setShowAgentResponse(true);
                    setIsAgentStreaming(true);
                }, 500);
            }
        }, 20);

        return () => clearInterval(streamInterval);
    }, [isUserStreaming]);

    // Stream agent message
    React.useEffect(() => {
        if (!isAgentStreaming) return;

        let currentIndex = 0;
        const streamInterval = setInterval(() => {
            if (currentIndex < AGENT_INTRO.length) {
                const chunkSize = Math.floor(Math.random() * 4) + 2;
                currentIndex = Math.min(currentIndex + chunkSize, AGENT_INTRO.length);
                setDisplayedAgentMessage(AGENT_INTRO.slice(0, currentIndex));
            } else {
                clearInterval(streamInterval);
                setIsAgentStreaming(false);
                // Show cards after streaming completes
                setTimeout(() => setShowCards(true), 300);
            }
        }, 15);

        return () => clearInterval(streamInterval);
    }, [isAgentStreaming]);

    // Auto-scroll to "Start Planning" button when a card is liked
    React.useEffect(() => {
        if (likedCards.length > 0 && startPlanningRef.current && cardContainerRef.current) {
            // Small delay to ensure the DOM has updated
            setTimeout(() => {
                const container = cardContainerRef.current;
                if (!container) return;
                
                // The container that actually scrolls is the one with overflow-y-auto inside cardContainerRef
                // Let's find it. It's the second child div (index 1) if structure holds, 
                // or we can attach a ref to the scrolling div directly.
                // Let's use a selector or better, update the refs.
                
                // Actually, let's fix the refs in the render method first to point to the scrolling container
                // But assuming cardContainerRef is pointing to the parent wrapper, we need to scroll the child.
                
                // Let's look at the structure:
                // div (ref=cardContainerRef) -> div (flex-col) -> div (header) + div (scrollable content)
                
                const scrollableDiv = container.querySelector('.overflow-y-auto');
                
                if (scrollableDiv && startPlanningRef.current) {
                     // Calculate the position relative to the scrollable container
                    const containerRect = scrollableDiv.getBoundingClientRect();
                    const targetRect = startPlanningRef.current.getBoundingClientRect();
                    const scrollTop = scrollableDiv.scrollTop;
                    
                    // We want to scroll so the bottom of the target is visible, or top?
                    // "Auto scroll new new destinations are liked" -> likely want to see the new item.
                    // The list is at the bottom.
                    
                    // Just scroll to bottom of the scrollable div
                    scrollableDiv.scrollTo({
                        top: scrollableDiv.scrollHeight,
                        behavior: 'smooth'
                    });
                }
            }, 300);
        }
    }, [likedCards.length]);

    // Handle swipe
    const handleSwipe = (direction: "left" | "right", card?: SwipeCardData) => {
        if (cards.length === 0) return;

        const topCard = card || cards[cards.length - 1];

        // Set exiting state for animation
        setExitingCardId(topCard.id);
        setExitDirection(direction);

        // Remaining cards after this one
        const remainingCards = cards.filter((c) => c.id !== topCard.id);

        // Wait for animation to complete before updating state
        setTimeout(() => {
            if (direction === "right") {
                // Add to liked cards (avoid duplicates)
                setLikedCards((prev) => {
                    if (prev.some((c) => c.id === topCard.id)) return prev;
                    return [...prev, topCard];
                });
            } else {
                // Track skipped cards
                setSkippedCards((prev) => [...prev, topCard]);
            }

            if (remainingCards.length === 0) {
                // Reset cards to repeat - bring back all destinations
                setCards([...DESTINATIONS].reverse());
                setSkippedCards([]);
            } else {
                setCards(remainingCards);
            }

            setExitingCardId(null);
            setExitDirection(null);
        }, 400);
    };

    // Handle Curated Picks Carousel Navigation
    const handleCuratedPrev = () => {
        if (cards.length === 0) return;
        const anglePerCard = 360 / cards.length;
        setCuratedRotation((prev) => prev + anglePerCard);
        setCuratedCarouselIndex((prev) => (prev - 1 + cards.length) % cards.length);
    };

    const handleCuratedNext = () => {
        if (cards.length === 0) return;
        const anglePerCard = 360 / cards.length;
        setCuratedRotation((prev) => prev - anglePerCard);
        setCuratedCarouselIndex((prev) => (prev + 1) % cards.length);
    };

    // Like the currently centered card
    const handleCuratedLike = () => {
        if (cards.length === 0) return;
        const activeCard = cards[curatedCarouselIndex];
        
        // Start animation (Fly up)
        setAnimatingLikeId(activeCard.id);

        // Wait for animation, then add to liked and remove from deck
        setTimeout(() => {
            // Add to liked cards (avoid duplicates)
            setLikedCards((prev) => {
                if (prev.some((c) => c.id === activeCard.id)) return prev;
                return [...prev, activeCard];
            });
            
            // Remove from deck and adjust carousel
            setCards((prev) => {
                const newCards = prev.filter(c => c.id !== activeCard.id);
                
                // If we're out of cards, recycle
                if (newCards.length === 0) {
                    setTimeout(() => {
                        setCards([...DESTINATIONS].reverse());
                        setCuratedRotation(0);
                        setCuratedCarouselIndex(0);
                    }, 500);
                    return [];
                }

                // Adjust index and rotation for new card count
                let newIndex = curatedCarouselIndex;
                if (newIndex >= newCards.length) {
                    newIndex = 0;
                }
                
                // Update rotation to align the current card perfectly to the front
                // The render loop places cards at index * (360 / count)
                // To face card at newIndex, we need rotation = -(newIndex * 360 / count)
                // Note: The faceCorrection depends on rotation, but it centers at 0 anyway.
                setTimeout(() => {
                    setCuratedCarouselIndex(newIndex);
                    const newAnglePerCard = 360 / newCards.length;
                    setCuratedRotation(-(newIndex * newAnglePerCard));
                }, 0);

                return newCards;
            });

            setAnimatingLikeId(null);
            
        }, 300);
    };

    // Button arrow handler - JUST navigates between cards, doesn't like/skip
    const handleButtonSwipe = (direction: "left" | "right") => {
        if (cards.length === 0) return;

        setCards((prevCards) => {
            if (prevCards.length === 0) return prevCards;

            const nextCards = [...prevCards];

            if (direction === "right") {
                // Move next card to top (cycle forward)
                const nextCard = nextCards.shift();
                if (!nextCard) return prevCards;
                nextCards.push(nextCard);
            } else {
                // Move previous card to top (cycle backward)
                const lastCard = nextCards.pop();
                if (!lastCard) return prevCards;
                nextCards.unshift(lastCard);
            }

            return nextCards;
        });
    };

    // Like button handler (same as swipe right)
    const handleLike = () => {
        if (cards.length === 0) return;
        const topCard = cards[cards.length - 1];
        handleSwipe("right", topCard);
    };

    return (
        <div className="w-full h-full mr-auto px-4 flex flex-col min-h-0 flex-1">

            {/* Chat Container */}
            <div
                className="flex flex-col rounded-2xl border border-white/10 bg-canvas-highlight/30 backdrop-blur-md overflow-hidden"
                style={{ height: "calc(100vh - 120px)", maxHeight: "860px" }}
            >
                {/* Chat Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-canvas-base/50">
                    <div className="flex items-center gap-2">
                        <Sparkle className="h-4 w-4 text-brand-indigo" weight="fill" />
                        <span className="font-semibold text-xl text-text-primary">Digital Wingmen AI</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Agent Activity accordion toggle */}
                        <button
                            onClick={toggleVisibility}
                            className="flex items-center gap-1 px-2 py-1 rounded-md border border-white/10 bg-canvas-base/70 hover:bg-canvas-highlight/60 text-sm font-mono uppercase tracking-wide text-text-secondary hover:text-text-primary transition-colors"
                        >
                            <span>Agent Activity</span>
                            <span className="text-[10px] text-text-tertiary">[{logs.length}]</span>
                            {isAgentVisible ? (
                                <CaretUp className="h-3 w-3" />
                            ) : (
                                <CaretDown className="h-3 w-3" />
                            )}
                        </button>
                        <div className="h-4 w-px bg-white/10" />
                        <div className="flex items-center gap-1">
                            <button
                                className="p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-brand-indigo transition-colors"
                                title="Chat History"
                            >
                                <ClockCounterClockwise className="h-4 w-4" />
                            </button>
                            <button
                                className="p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-emerald-400 transition-colors"
                                title="New Chat"
                            >
                                <Plus className="h-4 w-4" weight="bold" />
                            </button>
                            <button
                                className="p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-red-400 transition-colors"
                                title="Clear Chat"
                            >
                                <Trash className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
                {/* Body: Chat (left) + Trending Canvas (right) */}
                <div className="flex-1 min-h-0 flex flex-col md:flex-row">
                    {/* Left: Chat messages + composer */}
                    <div className="flex flex-col flex-1 min-h-0">
                        {/* Messages area */}
                        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 scroll-smooth no-scrollbar">
                            <div className="flex flex-col items-start gap-2">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="h-6 w-6 rounded-full bg-magic-gradient flex items-center justify-center">
                                        <Sparkle className="h-3 w-3 text-white" weight="fill" />
                                    </div>
                                    <span className="text-sm font-medium text-text-secondary">Digital Wingmen AI</span>
                                </div>
                                <div className="max-w-full rounded-2xl rounded-tl-sm bg-canvas-base px-4 py-3 text-base text-text-primary border border-white/5">
                                    {displayedGreeting}
                                    {isGreetingStreaming && (
                                        <span className="inline-block w-0.5 h-4 ml-0.5 bg-text-primary animate-pulse" />
                                    )}
                                </div>

                                {/* Follow-up details request */}
                                {showFollowup && (
                                    <div className="max-w-full mt-3 rounded-2xl rounded-tl-sm bg-canvas-base px-4 py-3 text-base text-text-primary border border-white/5">
                                        <p className="whitespace-pre-wrap leading-relaxed">
                                            {displayedFollowup}
                                            {isFollowupStreaming && (
                                                <span className="inline-block w-0.5 h-4 ml-0.5 bg-text-primary animate-pulse" />
                                            )}
                                        </p>
                                    </div>
                                )}

                                {/* Selection acknowledgement - appears once all details are set */}
                                {showSelectionAck && (
                                    <div className="max-w-full mt-3 rounded-2xl rounded-tl-sm bg-canvas-base px-4 py-3 text-base text-text-primary border border-white/5">
                                        <p className="whitespace-pre-wrap leading-relaxed">
                                            {displayedSelectionAck}
                                            {isSelectionAckStreaming && (
                                                <span className="inline-block w-0.5 h-4 ml-0.5 bg-text-primary animate-pulse" />
                                            )}
                                        </p>
                                    </div>
                                )}

                                {/* Explore prompt - suggests curated list or user preference */}
                                {showExplorePrompt && (
                                    <div className="flex flex-col items-start gap-2 mt-3">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="h-6 w-6 rounded-full bg-magic-gradient flex items-center justify-center">
                                                <Sparkle className="h-3 w-3 text-white" weight="fill" />
                                            </div>
                                            <span className="text-xs font-medium text-text-secondary">Digital Wingmen AI</span>
                                        </div>
                                        <div className="max-w-full rounded-2xl rounded-tl-sm bg-canvas-base px-4 py-3 text-base text-text-primary border border-white/5">
                                            <p className="whitespace-pre-wrap leading-relaxed">
                                                {displayedExplorePrompt}
                                                {isExplorePromptStreaming && (
                                                    <span className="inline-block w-0.5 h-4 ml-0.5 bg-text-primary animate-pulse" />
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Render user-typed messages first */}
                                {userMessages.map((msg, idx) => (
                                    <div key={`usr_${idx}`} className="flex flex-col items-end gap-2 w-full mt-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-medium text-text-secondary">You</span>
                                            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center border border-white/20">
                                                <User className="h-3 w-3 text-white" weight="fill" />
                                            </div>
                                        </div>
                                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-indigo/20 px-4 py-3 text-base text-text-primary border border-brand-indigo/30">
                                            {msg}
                                        </div>
                                    </div>
                                ))}

                                {/* Generating animation - shows while AI is thinking */}
                                {showGeneratingAnimation && (
                                    <div className="flex flex-col items-start gap-2 mt-3 animate-in fade-in duration-300">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="h-6 w-6 rounded-full bg-magic-gradient flex items-center justify-center relative overflow-hidden">
                                                <Sparkle className="h-3 w-3 text-white animate-spin-slow relative z-10" weight="fill" />
                                                <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                            </div>
                                            <span className="text-sm font-medium text-text-secondary animate-pulse">
                                                Curating destinations...
                                            </span>
                                        </div>
                                        {/* Shimmer line instead of dots for a cleaner look */}
                                        <div className="h-1 w-24 bg-gradient-to-r from-transparent via-brand-indigo/50 to-transparent animate-shimmer rounded-full" />
                                    </div>
                                )}

                                {/* Agent follow-up response - appears AFTER user messages */}
                                {showAgentFollowup && (
                                    <div className="flex flex-col items-start gap-2 mt-3">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="h-6 w-6 rounded-full bg-magic-gradient flex items-center justify-center">
                                                <Sparkle className="h-3 w-3 text-white" weight="fill" />
                                            </div>
                                            <span className="text-xs font-medium text-text-secondary">Digital Wingmen AI</span>
                                        </div>
                                        <div className="max-w-full rounded-2xl rounded-tl-sm bg-canvas-base px-4 py-3 text-base text-text-primary border border-white/5">
                                            <p className="whitespace-pre-wrap leading-relaxed">
                                                {displayedAgentFollowup}
                                                {isAgentFollowupStreaming && (
                                                    <span className="inline-block w-0.5 h-4 ml-0.5 bg-text-primary animate-pulse" />
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>

                        {/* Composer */}
                        <div className="p-4 border-t border-white/5 bg-canvas-base/30">
                            <div className="relative">
                                <Input
                                    value={userInput}
                                    onChange={(e) => setUserInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSend();
                                        }
                                    }}
                                    placeholder="Type anything to plan your trip..."
                                    className="pr-12 py-6 bg-canvas-surface border-white/5 focus-visible:ring-1 text-base"
                                />
                                <Button
                                    size="icon"
                                    onClick={handleSend}
                                    disabled={!userInput.trim()}
                                    className={cn(
                                        "absolute right-2 top-1.5 h-9 w-9 bg-transparent hover:bg-canvas-highlight text-brand-indigo transition-all",
                                        !userInput.trim() && "opacity-30 cursor-not-allowed"
                                    )}
                                >
                                    <PaperPlaneRight size={18} weight="fill" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Right: Curated swipe deck after follow-up, else show Trending */}
                    <div ref={cardContainerRef} className="w-full md:w-[44%] border-t md:border-t-0 md:border-l border-white/5 bg-canvas-base/30 min-h-0 flex flex-col">
                        {showAgentFollowup ? (
                            <div className="p-4 md:p-5 h-full flex flex-col min-h-0">
                                <div className="flex items-center justify-between mb-3 flex-shrink-0">
                                    <h3 className="text-sm font-semibold text-text-primary">Curated Picks</h3>
                                    <span className="text-xs text-text-tertiary">Use arrows to browse</span>
                                </div>
                                
                                <div className="flex-1 overflow-y-auto min-h-0 pr-1 -mr-1 custom-scrollbar no-scrollbar">
                                {/* 3D Carousel for Curated Picks */}
                                <div 
                                    className="relative flex items-center justify-center mb-4 perspective-[1200px] min-h-[620px]"
                                    style={{ perspective: `${CAROUSEL_PERSPECTIVE}px` }}
                                >
                                    <div
                                        className="relative w-[380px] h-[580px]"
                                        style={{
                                            transformStyle: 'preserve-3d',
                                            transform: `translateZ(-${getOptimalRadius(cards.length)}px) rotateY(${curatedRotation}deg)`,
                                            transition: 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                        }}
                                    >
                                        {cards.map((card, index) => {
                                            // Dynamic angle per card to close the circle (cover the space)
                                            const anglePerCard = 360 / cards.length;
                                            const cardAngle = index * anglePerCard;
                                            // Fixed radius for consistent look
                                            const radius = FIXED_RADIUS;
                                            
                                            const isAnimating = card.id === animatingLikeId;

                                            // Calculate visual angle relative to the camera
                                            // taking into account both the container rotation and card position
                                            const totalRotation = cardAngle + curatedRotation;
                                            let viewAngle = ((totalRotation % 360) + 360) % 360;
                                            if (viewAngle > 180) viewAngle -= 360;

                                            // Dynamic "Face Viewer" correction
                                            // When cards are few (large angles), they face away from camera.
                                            // We apply a counter-rotation to keep them visible (facing somewhat inward).
                                            // Factor 0.5 means a card at 90 deg will face 45 deg inward.
                                            // This ensures cards at 120 deg (N=3) are visible.
                                            const faceCorrection = -viewAngle * 0.5;

                                            return (
                                                <div
                                                    key={card.id}
                                                    className="absolute top-0 left-0 w-full h-full"
                                                    style={{
                                                        transformStyle: 'preserve-3d',
                                                        transform: `rotateY(${cardAngle}deg) translateZ(${radius}px) rotateY(${faceCorrection}deg) ${isAnimating ? 'translateY(-200px)' : ''}`,
                                                        opacity: isAnimating ? 0 : 1,
                                                        transition: isAnimating ? 'transform 0.3s ease-in, opacity 0.3s ease-in' : 'none',
                                                        backfaceVisibility: 'hidden', // Hide back of cards
                                                        // Force hardware acceleration to ensure crisp rendering
                                                        willChange: 'transform, opacity'
                                                    }}
                                                >
                                                    {/* Card Content - Replicating SwipeCard visual style but static */}
                                                    <div className="h-full w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-canvas-base flex flex-col">
                                                        {/* Image Section */}
                                                        <div className="relative h-[45%] overflow-hidden bg-black">
                                                            <img
                                                                src={card.image}
                                                                alt={card.name}
                                                                className="w-full h-full object-cover"
                                                                draggable={false}
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-canvas-base via-transparent to-transparent" />
                                                        </div>

                                                        {/* Content Section */}
                                                        <div className="flex-1 p-5 bg-canvas-elevated flex flex-col overflow-hidden relative">
                                                            <div className="flex items-start justify-between mb-2">
                                                                <div className="min-w-0 flex-1">
                                                                    <h3 className="text-2xl font-bold text-white flex items-center gap-2 truncate">
                                                                        {card.emoji} {card.name}
                                                                    </h3>
                                                                    <div className="flex items-center gap-1 text-text-secondary mt-1">
                                                                        {/* MapPin icon handled via CSS/Import or just use text if icon missing in this scope */}
                                                                         <span className="text-sm">{card.country}</span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <p className="text-text-secondary text-sm mb-4 line-clamp-4 leading-relaxed">
                                                                {card.description}
                                                            </p>

                                                            {/* Rating */}
                                                            <div className="flex justify-center mt-auto mb-5">
                                                                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-canvas-base/80 border border-white/10 shadow-sm">
                                                                    <span className="text-amber-400 text-base">★</span>
                                                                    <span className="text-base font-semibold text-text-primary">
                                                                        {card.rating.toFixed(1)}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Highlights */}
                                                            <div className="flex flex-wrap gap-2 justify-center">
                                                                {card.highlights.slice(0, 3).map((highlight) => (
                                                                    <span
                                                                        key={highlight}
                                                                        className="px-2.5 py-1 rounded-full bg-brand-indigo/20 text-brand-indigo text-xs font-medium"
                                                                    >
                                                                        {highlight}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                    {/* Controls */}
                                    <div className="flex items-center justify-center gap-6 mb-8 mt-2">
                                        <button
                                            onClick={handleCuratedPrev}
                                        className="h-12 w-12 rounded-full flex items-center justify-center border border-white/20 bg-canvas-surface hover:bg-white/5 text-white transition-all hover:scale-110"
                                    >
                                        <CaretLeft className="h-5 w-5" weight="bold" />
                                    </button>
                                    
                                    <button
                                        onClick={handleCuratedLike}
                                        className="h-14 w-14 rounded-full flex items-center justify-center border-2 border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 transition-all hover:scale-110 shadow-glow"
                                    >
                                        <Heart className="h-6 w-6" weight="fill" />
                                    </button>
                                    
                                    <button
                                        onClick={handleCuratedNext}
                                        className="h-12 w-12 rounded-full flex items-center justify-center border border-white/20 bg-canvas-surface hover:bg-white/5 text-white transition-all hover:scale-110"
                                    >
                                        <CaretRight className="h-5 w-5" weight="bold" />
                                    </button>
                                </div>

                                    {likedCards.length > 0 && (
                                        <div
                                            ref={startPlanningRef}
                                            className="mt-2 p-3 rounded-xl border border-white/10 bg-canvas-surface flex-shrink-0 mb-4"
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                            <div>
                                                <p className="text-[10px] text-text-tertiary uppercase tracking-wider">Selected</p>
                                                <p className="text-xs text-text-secondary">
                                                    {likedCards.length} destination{likedCards.length > 1 ? "s" : ""}
                                                </p>
                                            </div>
                                        </div>
                                            <div className="space-y-1.5">
                                                {likedCards.map((card) => (
                                                    <div
                                                    key={card.id}
                                                    className="flex items-center justify-between rounded-lg bg-canvas-highlight/40 px-3 py-2"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-text-primary truncate">
                                                            {card.name}
                                                        </p>
                                                    </div>
                                                    <Button
                                                        size="sm"
                                                        className="h-7 text-xs"
                                                        onClick={() => {
                                                            try {
                                                                // Save trip details for the Trip Studio
                                                                const tripData = {
                                                                    destination: card.name,
                                                                    country: card.country,
                                                                    emoji: card.emoji,
                                                                    startDate: dateRange.start || undefined,
                                                                    endDate: dateRange.end || undefined,
                                                                    travelers: travelers,
                                                                    tripType: tripType || undefined,
                                                                };

                                                                if (typeof window !== "undefined") {
                                                                    sessionStorage.setItem(`trip-${card.id}`, JSON.stringify(tripData));
                                                                }
                                                                // ... (History persistence logic handled in router push mostly)
                                                                router.push(`/trip/${card.id}`);
                                                            } catch (e) {
                                                                console.error(e);
                                                            }
                                                        }}
                                                    >
                                                        Plan <ArrowRight className="ml-1 h-3 w-3" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 md:p-5 h-full flex flex-col min-h-0 overflow-y-auto no-scrollbar">
                                <div className="flex items-center justify-between mb-4 flex-shrink-0">
                                    <h3 className="text-lg font-semibold text-text-primary">Trending Now</h3>
                                    <span className="text-sm text-text-tertiary">Drag to rotate</span>
                                </div>
                                {/* 3D Rotating Carousel - uses component-level state */}
                                <div
                                    className="relative flex-1 min-h-[380px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
                                    style={{ perspective: '600px', userSelect: 'none', WebkitUserSelect: 'none' }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        setIsCarouselDragging(true);
                                        const clientX = 'touches' in e ? (e as unknown as React.TouchEvent).touches[0].clientX : e.clientX;
                                        carouselDragStartX.current = clientX;
                                        carouselStartRotation.current = carouselRotation;
                                    }}
                                    onMouseMove={(e) => {
                                        if (!isCarouselDragging) return;
                                        e.preventDefault();
                                        const clientX = 'touches' in e ? (e as unknown as React.TouchEvent).touches[0].clientX : e.clientX;
                                        const deltaX = clientX - carouselDragStartX.current;
                                        const newRotation = carouselStartRotation.current - deltaX * 0.3;
                                        setCarouselRotation(newRotation);
                                    }}
                                    onMouseUp={(e) => {
                                        e.preventDefault();
                                        setIsCarouselDragging(false);
                                    }}
                                    onMouseLeave={(e) => {
                                        e.preventDefault();
                                        setIsCarouselDragging(false);
                                    }}
                                    onTouchStart={(e) => {
                                        e.preventDefault();
                                        setIsCarouselDragging(true);
                                        carouselDragStartX.current = e.touches[0].clientX;
                                        carouselStartRotation.current = carouselRotation;
                                    }}
                                    onTouchMove={(e) => {
                                        if (!isCarouselDragging) return;
                                        e.preventDefault();
                                        const deltaX = e.touches[0].clientX - carouselDragStartX.current;
                                        setCarouselRotation(carouselStartRotation.current - deltaX * 0.3);
                                    }}
                                    onTouchEnd={(e) => {
                                        e.preventDefault();
                                        setIsCarouselDragging(false);
                                    }}
                                >
                                    {/* Ambient glow effect */}
                                    <div
                                        className="absolute inset-0 pointer-events-none"
                                        style={{
                                            background: 'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0.05) 40%, transparent 70%)',
                                        }}
                                    />
                                    {/* Vignette edges */}
                                    <div
                                        className="absolute inset-0 pointer-events-none"
                                        style={{
                                            background: 'radial-gradient(ellipse 80% 60% at 50% 50%, transparent 40%, rgba(0,0,0,0.4) 100%)',
                                        }}
                                    />
                                    {/* Carousel container */}
                                    <div
                                        className="relative w-[160px] h-[220px]"
                                        style={{
                                            transformStyle: 'preserve-3d',
                                            transform: `rotateY(${carouselRotation}deg)`,
                                            transition: isCarouselDragging ? 'none' : 'transform 0.3s ease-out',
                                        }}
                                    >
                                        {TRENDING_FILTERED.slice(0, 10).map((d, index) => {
                                            const anglePerCard = 360 / 10;
                                            const cardAngle = index * anglePerCard;
                                            const radius = 320;
                                            return (
                                                <div
                                                    key={d.id}
                                                    className="absolute top-0 left-0 w-full h-full group"
                                                    style={{
                                                        transformStyle: 'preserve-3d',
                                                        transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                                                        backfaceVisibility: 'hidden',
                                                    }}
                                                >
                                                    <div
                                                        className="relative rounded-xl overflow-hidden border border-white/10 
                                                                   transition-all duration-300 ease-out
                                                                   group-hover:scale-110 group-hover:border-indigo-500/50 group-hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]"
                                                        style={{
                                                            width: '160px',
                                                            height: '220px',
                                                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 15px rgba(0,0,0,0.5)',
                                                        }}>
                                                        <div className="absolute inset-0 overflow-hidden">
                                                            <img
                                                                src={d.image}
                                                                alt={d.name}
                                                                className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                                                                draggable={false}
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                                                            <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/10 transition-all duration-300" />
                                                        </div>
                                                        <div className="absolute bottom-3 left-3 right-3 z-20">
                                                            <p className="text-[9px] text-white/60 uppercase tracking-widest truncate">{d.country}</p>
                                                            <p className="text-sm font-semibold text-white leading-tight truncate group-hover:text-indigo-200 transition-colors">{d.name}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Destination cards removed for Vibe Check cleanup */}

                {/* Results removed for Vibe Check cleanup */}
            </div>
        </div>
    );
}

