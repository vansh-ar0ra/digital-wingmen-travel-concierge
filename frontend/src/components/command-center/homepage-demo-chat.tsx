"use client";

import * as React from "react";
import { Sparkle, Plus, Trash, ClockCounterClockwise } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// Demo conversation removed for Vibe Check cleanup
const DEMO_MESSAGES: Array<{ id: string; type: 'user' | 'agent'; content: string; author?: string }> = [];

// Agent badge styling
const AGENT_COLORS: Record<string, string> = {
    place_agent: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    poi_agent: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    "Digital Wingmen": "bg-brand-indigo/20 text-brand-indigo border-brand-indigo/30",
};

const AGENT_LABELS: Record<string, string> = {
    place_agent: "Place Agent",
    poi_agent: "POI Agent",
    "Digital Wingmen": "Digital Wingmen",
};

export function HomepageDemoChat() {
    // Streaming disabled since messages are removed
    const [streamingMessageId] = React.useState<string | null>(null);
    const [displayedContent] = React.useState<string>("");
    const [isStreaming] = React.useState(false);

    return (
        <div className="w-full max-w-3xl mr-auto">
            <div className="flex items-center justify-between mb-4 px-4 lg:px-0">
                <h2 className="text-xl font-semibold text-text-primary">See Digital Wingmen in Action</h2>
                <span className="text-sm text-brand-indigo">Live Demo</span>
            </div>

            {/* Chat Container */}
            <div className="rounded-2xl border border-white/10 bg-canvas-highlight/50 backdrop-blur-md overflow-hidden">
                {/* Chat Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-canvas-base/50">
                    <div className="flex items-center gap-2">
                        <Sparkle className="h-4 w-4 text-brand-indigo" weight="fill" />
                        <span className="font-semibold text-sm text-text-primary">Digital Wingmen AI</span>
                    </div>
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
                {/* Chat Messages */}
                <div className="p-6 space-y-5 max-h-[600px] overflow-y-auto scrollbar-thin-left">
                    {/* Messages intentionally removed for Vibe Check demo */}
                    {DEMO_MESSAGES.length === 0 && (
                        <div className="text-center text-sm text-text-muted py-16">
                            No messages yet. Ask Digital Wingmen anything about travel.
                        </div>
                    )}
                </div>

                {/* Inactive Input Field */}
                <div className="border-t border-white/5 p-4 bg-canvas-base/30">
                    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-canvas-base px-4 py-3">
                        <input
                            type="text"
                            placeholder="Ask Digital Wingmen anything about travel..."
                            className="flex-1 bg-transparent text-sm text-text-secondary placeholder:text-text-muted outline-none"
                            disabled
                        />
                        <div className="h-8 w-8 rounded-full bg-magic-gradient flex items-center justify-center opacity-50">
                            <Sparkle className="h-4 w-4 text-white" weight="fill" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
