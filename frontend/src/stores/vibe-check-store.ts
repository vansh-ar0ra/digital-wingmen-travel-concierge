import { create } from "zustand";
import { SwipeCardData } from "@/components/command-center/swipe-card";

interface VibeCheckState {
    // Home Page Filter State (Persisted)
    filterDateRange: { start: string; end: string };
    filterTravelers: number;
    filterTripType: string | null;
    filterDestination: {
        destination: string;
        country: string;
        emoji: string;
        month: string;
        query: string;
    } | null;

    // Actions
    setFilterDateRange: (range: { start: string; end: string }) => void;
    setFilterTravelers: (count: number) => void;
    setFilterTripType: (type: string | null) => void;
    setFilterDestination: (destination: VibeCheckState['filterDestination']) => void;

    // Card State
    likedCards: SwipeCardData[];
    skippedCards: SwipeCardData[];
    cards: SwipeCardData[]; // Store the current deck order
    
    // Chat State
    userMessages: string[];
    userInput: string;
    
    // Context Tracking (to know when to reset)
    currentContextId: string | null;
    
    // Flow/Streaming State (Tracks if a step has completed)
    isGreetingComplete: boolean;
    isFollowupComplete: boolean;
    isSelectionAckComplete: boolean;
    isExplorePromptComplete: boolean;
    hasAutoTyped: boolean;
    isAgentFollowupComplete: boolean;
    areCardsVisible: boolean;

    // Actions
    setLikedCards: (cards: SwipeCardData[] | ((prev: SwipeCardData[]) => SwipeCardData[])) => void;
    setSkippedCards: (cards: SwipeCardData[] | ((prev: SwipeCardData[]) => SwipeCardData[])) => void;
    setCards: (cards: SwipeCardData[] | ((prev: SwipeCardData[]) => SwipeCardData[])) => void;
    setUserMessages: (messages: string[] | ((prev: string[]) => string[])) => void;
    setUserInput: (input: string) => void;
    setCurrentContextId: (id: string | null) => void;
    
    // Completion Setters
    setGreetingComplete: (value: boolean) => void;
    setFollowupComplete: (value: boolean) => void;
    setSelectionAckComplete: (value: boolean) => void;
    setExplorePromptComplete: (value: boolean) => void;
    setHasAutoTyped: (value: boolean) => void;
    setAgentFollowupComplete: (value: boolean) => void;
    setCardsVisible: (value: boolean) => void;
    
    // Reset
    resetVibeCheck: () => void;
}

export const useVibeCheckStore = create<VibeCheckState>((set) => ({
    // Default Filter State
    filterDateRange: { start: "", end: "" },
    filterTravelers: 0,
    filterTripType: null,
    filterDestination: null,

    // Filter Actions
    setFilterDateRange: (range) => set({ filterDateRange: range }),
    setFilterTravelers: (count) => set({ filterTravelers: count }),
    setFilterTripType: (type) => set({ filterTripType: type }),
    setFilterDestination: (destination) => set({ filterDestination: destination }),

    likedCards: [],
    skippedCards: [],
    cards: [],
    userMessages: [],
    userInput: "",
    currentContextId: null,
    
    isGreetingComplete: false,
    isFollowupComplete: false,
    isSelectionAckComplete: false,
    isExplorePromptComplete: false,
    hasAutoTyped: false,
    isAgentFollowupComplete: false,
    areCardsVisible: false,

    setLikedCards: (updater) => set((state) => ({ 
        likedCards: typeof updater === 'function' ? updater(state.likedCards) : updater 
    })),
    setSkippedCards: (updater) => set((state) => ({ 
        skippedCards: typeof updater === 'function' ? updater(state.skippedCards) : updater 
    })),
    setCards: (updater) => set((state) => ({ 
        cards: typeof updater === 'function' ? updater(state.cards) : updater 
    })),
    setUserMessages: (updater) => set((state) => ({ 
        userMessages: typeof updater === 'function' ? updater(state.userMessages) : updater 
    })),
    setUserInput: (input) => set({ userInput: input }),
    setCurrentContextId: (id) => set({ currentContextId: id }),
    
    setGreetingComplete: (value) => set({ isGreetingComplete: value }),
    setFollowupComplete: (value) => set({ isFollowupComplete: value }),
    setSelectionAckComplete: (value) => set({ isSelectionAckComplete: value }),
    setExplorePromptComplete: (value) => set({ isExplorePromptComplete: value }),
    setHasAutoTyped: (value) => set({ hasAutoTyped: value }),
    setAgentFollowupComplete: (value) => set({ isAgentFollowupComplete: value }),
    setCardsVisible: (value) => set({ areCardsVisible: value }),
    
    resetVibeCheck: () => set({
        filterDateRange: { start: "", end: "" },
        filterTravelers: 0,
        filterTripType: null,
        filterDestination: null,
        
        likedCards: [],
        skippedCards: [],
        cards: [], // Will need to be re-initialized by the component
        userMessages: [],
        userInput: "",
        currentContextId: null,
        isGreetingComplete: false,
        isFollowupComplete: false,
        isSelectionAckComplete: false,
        isExplorePromptComplete: false,
        hasAutoTyped: false,
        isAgentFollowupComplete: false,
        areCardsVisible: false,
    }),
}));

