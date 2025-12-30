/**
 * SSE API Client for Travel Concierge Backend
 * Handles real-time streaming communication with ADK agents
 */

// Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export interface MessagePart {
    text?: string;
    functionCall?: {
        name: string;
        args: Record<string, unknown>;
    };
    functionResponse?: {
        name: string;
        response: unknown;
    };
}

export interface AgentEvent {
    author: string;
    content: {
        parts: MessagePart[];
    };
    error?: string;
}

export interface SendMessagePayload {
    session_id: string;
    app_name: string;
    user_id: string;
    new_message: {
        role: 'user';
        parts: Array<{ text: string }>;
    };
}

export type EventCallback = (event: AgentEvent) => void;
export type ErrorCallback = (error: Error) => void;
export type CompleteCallback = () => void;

/**
 * Creates a new session with the backend
 */
export async function createSession(userId: string, sessionId: string): Promise<void> {
    const sessionEndpoint = `${API_BASE_URL}/apps/travel_concierge/users/${userId}/sessions/${sessionId}`;
    
    const response = await fetch(sessionEndpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to create session: ${response.statusText}`);
    }
}

/**
 * Streams a message to the agent and calls callbacks for each event
 */
export async function streamMessage(
    userId: string,
    sessionId: string,
    message: string,
    onEvent: EventCallback,
    onError: ErrorCallback,
    onComplete: CompleteCallback
): Promise<void> {
    const payload: SendMessagePayload = {
        session_id: sessionId,
        app_name: 'travel_concierge',
        user_id: userId,
        new_message: {
            role: 'user',
            parts: [{ text: message }],
        },
    };

    try {
        const response = await fetch(`${API_BASE_URL}/run_sse`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
                'Accept': 'text/event-stream',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
            throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            
            if (done) {
                break;
            }

            buffer += decoder.decode(value, { stream: true });
            
            // Process complete SSE events (lines ending with newline)
            const lines = buffer.split('\n');
            buffer = lines.pop() || ''; // Keep incomplete line in buffer

            for (const line of lines) {
                if (!line.trim()) continue;
                
                // SSE format: "data: {...json...}"
                if (line.startsWith('data: ')) {
                    const jsonString = line.slice(6).trim();
                    try {
                        const event: AgentEvent = JSON.parse(jsonString);
                        onEvent(event);
                    } catch (parseError) {
                        console.warn('Failed to parse SSE event:', jsonString);
                    }
                }
            }
        }

        onComplete();
    } catch (error) {
        onError(error as Error);
    }
}

/**
 * Extracts text content from an agent event
 */
export function extractTextFromEvent(event: AgentEvent): string | null {
    if (!event.content?.parts) return null;
    
    for (const part of event.content.parts) {
        if (part.text) {
            return part.text;
        }
    }
    return null;
}

/**
 * Extracts function calls from an agent event
 */
export function extractFunctionCalls(event: AgentEvent): Array<{ name: string; args: Record<string, unknown> }> {
    if (!event.content?.parts) return [];
    
    return event.content.parts
        .filter((part) => part.functionCall)
        .map((part) => part.functionCall!);
}

/**
 * Extracts function responses from an agent event
 */
export function extractFunctionResponses(event: AgentEvent): Array<{ name: string; response: unknown }> {
    if (!event.content?.parts) return [];
    
    return event.content.parts
        .filter((part) => part.functionResponse)
        .map((part) => part.functionResponse!);
}

/**
 * Determines the trip phase from agent responses
 */
export type TripPhase = 'pre-booking' | 'pre-trip' | 'in-trip' | 'post-trip';

export function detectPhaseFromAgent(agentName: string): TripPhase | null {
    const phaseMap: Record<string, TripPhase> = {
        'inspiration_agent': 'pre-booking',
        'planning_agent': 'pre-booking',
        'booking_agent': 'pre-booking',
        'pre_trip_agent': 'pre-trip',
        'in_trip_agent': 'in-trip',
        'post_trip_agent': 'post-trip',
    };
    
    return phaseMap[agentName] || null;
}
