"use client";

import * as React from "react";
import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Panel, PanelGroup, PanelResizeHandle, ImperativePanelHandle } from "react-resizable-panels";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PhaseIndicator } from "@/components/ui/phase-indicator";
import { Sparkle, ArrowLeft, Calendar, Terminal, ChatCircle, CaretLeft, CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import { useAgentActivityStore } from "@/stores/agent-activity-store";
import { AgentTerminal } from "@/components/agent-terminal";

interface TripStudioLayoutProps {
    chat: React.ReactNode;
    canvas: React.ReactNode;
    activePhase?: number;
    completedPhases?: number[];
    tripName?: string;
    onShowCalendar?: () => void;
    showCalendarButton?: boolean;
}

export function TripStudioLayout({
    chat,
    canvas,
    activePhase = 2,
    completedPhases = [1],
    tripName = "Your Trip",
    onShowCalendar,
    showCalendarButton = false,
}: TripStudioLayoutProps) {
    const isDesktop = useMediaQuery("(min-width: 768px)");
    const [activeTab, setActiveTab] = React.useState<"chat" | "plan">("plan");
    const { isVisible: isAgentVisible, toggleVisibility: toggleAgentVisibility, logs } = useAgentActivityStore();

    // Collapsible chat pane state
    const [isChatCollapsed, setIsChatCollapsed] = React.useState(false);
    const chatPanelRef = React.useRef<ImperativePanelHandle>(null);

    const toggleChatPane = React.useCallback(() => {
        const panel = chatPanelRef.current;
        if (!panel) return;

        if (isChatCollapsed) {
            panel.resize(30);
        } else {
            panel.resize(0);
        }
        setIsChatCollapsed(!isChatCollapsed);
    }, [isChatCollapsed]);

    return (
        <div className="flex flex-col h-screen bg-canvas-base">
            {/* Header with Phase Indicator */}
            <header className="relative z-20 border-b border-white/5 bg-canvas-base/80 backdrop-blur-md">
                {/* Top Bar */}
                <div className="flex items-center justify-between px-4 lg:px-6 h-14">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2 text-text-secondary hover:text-white transition-colors">
                            <ArrowLeft className="h-4 w-4" />
                            <span className="text-sm hidden sm:inline">Back</span>
                        </Link>
                        <div className="h-4 w-px bg-white/10" />
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-lg bg-magic-gradient flex items-center justify-center">
                                <Sparkle className="h-4 w-4 text-white" weight="fill" />
                            </div>
                            <span className="font-semibold text-white text-sm">{tripName}</span>
                        </div>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-2">
                        {/* Agent Activity Button */}
                        <button
                            onClick={toggleAgentVisibility}
                            className={cn(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors",
                                isAgentVisible
                                    ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30"
                                    : "bg-white/5 border-white/10 text-text-secondary hover:text-white hover:border-white/20"
                            )}
                            title="Toggle Agent Activity"
                        >
                            <Terminal className="h-4 w-4" weight={isAgentVisible ? "fill" : "regular"} />
                            <span className="text-sm font-medium hidden sm:inline">Agent Activity</span>
                            {logs.length > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                                    {logs.length}
                                </span>
                            )}
                        </button>

                        {/* Calendar Button */}
                        {showCalendarButton && onShowCalendar && (
                            <button
                                onClick={onShowCalendar}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-indigo/20 border border-brand-indigo/30 text-brand-indigo hover:bg-brand-indigo/30 transition-colors"
                                title="View Trip Calendar"
                            >
                                <Calendar className="h-4 w-4" weight="fill" />
                                <span className="text-sm font-medium hidden sm:inline">View Trip</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Phase Indicator */}
                <div className="px-4 lg:px-6 pb-4">
                    <PhaseIndicator
                        activePhase={activePhase}
                        completedPhases={completedPhases}
                        className="max-w-4xl mx-auto"
                    />
                </div>
            </header>

            {/* Main Content Area */}
            {!isDesktop ? (
                <div className="flex flex-1 flex-col overflow-hidden">
                    {/* Mobile Header Tabs - Only show if chat is available */}
                    {chat && (
                        <div className="flex items-center justify-center border-b border-white/5 bg-canvas-base p-2">
                            <div className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-lg bg-canvas-highlight p-1">
                                <button
                                    onClick={() => setActiveTab("chat")}
                                    className={cn(
                                        "rounded-md py-1.5 text-sm font-medium transition-all",
                                        activeTab === "chat"
                                            ? "bg-canvas-surface text-white shadow-sm"
                                            : "text-text-secondary hover:text-white"
                                    )}
                                >
                                    Chat
                                </button>
                                <button
                                    onClick={() => setActiveTab("plan")}
                                    className={cn(
                                        "rounded-md py-1.5 text-sm font-medium transition-all",
                                        activeTab === "plan"
                                            ? "bg-canvas-surface text-white shadow-sm"
                                            : "text-text-secondary hover:text-white"
                                    )}
                                >
                                    Plan
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Mobile Content */}
                    <div className="flex-1 overflow-hidden relative">
                        {chat && (
                            <div
                                className={cn(
                                    "absolute inset-0 transition-opacity duration-300",
                                    activeTab === "chat" ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                                )}
                            >
                                {chat}
                            </div>
                        )}
                        <div
                            className={cn(
                                "absolute inset-0 transition-opacity duration-300",
                                !chat || activeTab === "plan" ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                            )}
                        >
                            {canvas}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-1 overflow-hidden relative">
                    {chat ? (
                        <>
                            {/* Fixed Toggle Button - Always Visible */}
                            <button
                                onClick={toggleChatPane}
                                className={cn(
                                    "fixed z-50 group",
                                    "flex items-center justify-center",
                                    "w-6 h-16",
                                    "bg-canvas-surface/40 backdrop-blur-sm",
                                    "border border-white/5",
                                    "rounded-r-lg",
                                    "shadow-sm shadow-black/10",
                                    "transition-all duration-300 ease-out",
                                    "hover:bg-canvas-surface/90 hover:border-white/20",
                                    "hover:shadow-md hover:shadow-black/20",
                                    "hover:w-7",
                                    "opacity-60 hover:opacity-100",
                                    isChatCollapsed
                                        ? "left-0 bg-gradient-to-r from-brand-indigo/20 to-canvas-surface/40 border-brand-indigo/20"
                                        : "left-[calc(30%-3px)]"
                                )}
                                style={{
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    left: isChatCollapsed ? '0px' : undefined
                                }}
                                title={isChatCollapsed ? "Expand chat" : "Collapse chat"}
                            >
                                {isChatCollapsed ? (
                                    <div className="flex flex-col items-center gap-1.5">
                                        <ChatCircle
                                            className="h-4 w-4 text-brand-indigo/60 transition-all group-hover:scale-110 group-hover:text-brand-indigo"
                                            weight="fill"
                                        />
                                        <CaretRight
                                            className="h-3.5 w-3.5 text-brand-indigo/50 group-hover:text-brand-indigo/80 transition-colors"
                                            weight="bold"
                                        />
                                    </div>
                                ) : (
                                    <CaretLeft
                                        className="h-4 w-4 text-text-tertiary group-hover:text-text-secondary transition-colors"
                                        weight="bold"
                                    />
                                )}
                            </button>

                            <PanelGroup direction="horizontal" className="flex-1 w-full">
                                <Panel
                                    ref={chatPanelRef}
                                    defaultSize={30}
                                    minSize={0}
                                    maxSize={40}
                                    collapsible={true}
                                    collapsedSize={0}
                                    onCollapse={() => setIsChatCollapsed(true)}
                                    onExpand={() => setIsChatCollapsed(false)}
                                    className={cn(
                                        "overflow-hidden transition-all duration-300 ease-out",
                                        isChatCollapsed && "!w-0"
                                    )}
                                >
                                    <div className={cn(
                                        "h-full w-full overflow-hidden transition-opacity duration-200",
                                        isChatCollapsed ? "opacity-0" : "opacity-100"
                                    )}>
                                        {chat}
                                    </div>
                                </Panel>

                                <PanelResizeHandle
                                    className={cn(
                                        "w-1 transition-all duration-200",
                                        isChatCollapsed
                                            ? "bg-transparent"
                                            : "bg-canvas-highlight hover:bg-brand-indigo"
                                    )}
                                />

                                <Panel defaultSize={70} className="overflow-hidden">
                                    <div className="h-full w-full overflow-hidden">{canvas}</div>
                                </Panel>
                            </PanelGroup>
                        </>
                    ) : (
                        <div className="flex-1 w-full overflow-hidden">
                            {canvas}
                        </div>
                    )}

                    {/* Agent Terminal - Right Side Panel */}
                    {/* Handled by AppLayoutWrapper globally */}
                </div>
            )}
        </div>
    );
}


