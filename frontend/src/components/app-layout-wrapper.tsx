"use client";

import * as React from "react";
import { AgentTerminal } from "@/components/agent-terminal";
import { useAgentActivityStore } from "@/stores/agent-activity-store";
import { usePathname } from "next/navigation";

interface AppLayoutWrapperProps {
    children: React.ReactNode;
}

export function AppLayoutWrapper({ children }: AppLayoutWrapperProps) {
    const { isVisible } = useAgentActivityStore();
    const pathname = usePathname();

    // Don't show terminal on landing page
    const isLandingPage = pathname === "/";

    return (
        <div className="flex h-full overflow-hidden">
            {/* Main Content - 80% when terminal visible, 100% otherwise */}
            {/* Has its own scroll context */}
            <div
                className={
                    isLandingPage || !isVisible
                        ? "w-full h-full overflow-y-auto"
                        : "w-[80%] h-full overflow-y-auto"
                }
            >
                {children}
            </div>

            {/* Agent Terminal - 20% with independent scroll */}
            {!isLandingPage && isVisible && (
                <div className="w-[20%] h-full flex-shrink-0 overflow-hidden">
                    <AgentTerminal />
                </div>
            )}
        </div>
    );
}
