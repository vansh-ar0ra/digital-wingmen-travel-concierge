/**
 * Phase-Aware Canvas View
 * Renders different content based on the current trip phase
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useSessionStore } from '@/stores/session-store';
import { TripPhase } from '@/lib/api-client';
import { motion, AnimatePresence } from 'framer-motion';

// Phase Components
import { DestinationGrid, DestinationData } from './destination-card';
import { FlightSelectionPanel, FlightData, SeatData } from './flight-selection';
import { HotelSelectionPanel, HotelData, RoomData, RoomType } from './hotel-selection';
import { BookingSummary, PaymentMethodSelector, BookingConfirmation, PaymentError, ProcessingPayment, PaymentMethod } from './booking-flow';
import { ReviewSummary } from './review-summary';
import { CountdownWidget, TravelChecklist, PackingList, DocumentReminder, defaultChecklistItems } from './pre-trip';
import { TripMonitor, TransitGuide, FlightStatusData, WeatherData, TransitStep } from './in-trip';
import { TripRecap, FeedbackForm, PreferenceCard } from './post-trip';
import { CalendarView } from './calendar-view';

// New P0 Components
import { AgentHandoffIndicator } from './agent-handoff';
import { AlertStack, TripHealthDashboard, mockAlerts, mockHealthCategories } from './alert-system';
import { IntelligencePanel, mockIntelligence } from './intelligence-panel';

// P1 Components
import { POIDiscoveryPanel, mockPOIs } from './poi-discovery';
import { EventVerificationPanel, mockEventBookings } from './event-verification';
import { DynamicTransit, mockTransitRoute } from './dynamic-transit';
import { ItineraryOutput, mockGeneratedItinerary } from './itinerary-output';

// P2 Components
import { InteractiveMap, mockMapMarkers, mockMapRoutes } from './interactive-map';
import { PreferenceProfile, mockLearnedPreferences } from './preference-panel';
import { PhaseNavigator } from './phase-navigator';

// Sample data for demo
const sampleDestinations: DestinationData[] = [
    {
        id: 'dest-1',
        name: 'Tokyo',
        country: 'Japan',
        description: 'A fascinating blend of ultra-modern and traditional, from neon-lit skyscrapers to historic temples.',
        image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=400&q=80',
        rating: 4.9,
        flightTime: '14h 30m',
        bestFor: ['Culture', 'Food', 'Technology'],
    },
    {
        id: 'dest-2',
        name: 'Bali',
        country: 'Indonesia',
        description: 'Tropical paradise with stunning beaches, ancient temples, and vibrant cultural experiences.',
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=400&q=80',
        rating: 4.8,
        flightTime: '16h',
        bestFor: ['Beaches', 'Wellness', 'Nature'],
    },
];

const sampleFlights: FlightData[] = [
    {
        id: 'fl-1',
        airline: 'Singapore Airlines',
        flightNumber: 'SQ 11',
        departureTime: '10:30',
        arrivalTime: '18:45',
        departureAirport: 'SFO',
        arrivalAirport: 'NRT',
        duration: '11h 15m',
        price: 1250,
        stops: 0,
        cabinClass: 'Economy',
    },
    {
        id: 'fl-2',
        airline: 'Japan Airlines',
        flightNumber: 'JL 001',
        departureTime: '14:00',
        arrivalTime: '17:30',
        departureAirport: 'SFO',
        arrivalAirport: 'NRT',
        duration: '11h 30m',
        price: 980,
        stops: 0,
        cabinClass: 'Economy',
    },
];

const sampleHotels: HotelData[] = [
    {
        id: 'ht-1',
        name: 'Park Hyatt Tokyo',
        address: 'Shinjuku, Tokyo',
        rating: 4.9,
        reviewCount: 2340,
        pricePerNight: 450,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=300&q=80',
        amenities: ['wifi', 'pool', 'breakfast'],
        distanceFromCenter: '2.5km',
    },
    {
        id: 'ht-2',
        name: 'Aman Tokyo',
        address: 'Otemachi, Tokyo',
        rating: 4.8,
        reviewCount: 890,
        pricePerNight: 450,
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=300&q=80',
        amenities: ['wifi', 'pool', 'breakfast'],
        distanceFromCenter: '1km',
    },
];

interface PhaseCanvasProps {
    className?: string;
}

export function PhaseCanvas({ className }: PhaseCanvasProps) {
    const currentPhase = useSessionStore((state) => state.currentPhase);
    const agentOutputs = useSessionStore((state) => state.agentOutputs);

    // Local state for selections
    const [selectedDestination, setSelectedDestination] = React.useState<string>();
    const [selectedFlight, setSelectedFlight] = React.useState<string>();
    const [selectedHotel, setSelectedHotel] = React.useState<string>();
    const [selectedPayment, setSelectedPayment] = React.useState<PaymentMethod>();
    const [bookingStep, setBookingStep] = React.useState<'select' | 'payment' | 'processing' | 'confirmed' | 'error'>('select');
    const [canvasView, setCanvasView] = React.useState<'calendar' | 'content'>('content');
    const [hotelSelections, setHotelSelections] = React.useState<Record<string, { roomCount: number; roomType: RoomType }>>({});

    // Render content based on phase
    const renderPhaseContent = () => {
        switch (currentPhase) {
            case 'pre-booking':
                return (
                    <div className="space-y-6">
                        {/* Inspiration Mode - Destinations */}
                        {!selectedDestination && (
                            <div>
                                <h2 className="text-lg font-semibold text-text-primary mb-4">Discover Destinations</h2>
                                <DestinationGrid
                                    destinations={((agentOutputs.place as DestinationData[])?.length > 0 ? (agentOutputs.place as DestinationData[]) : sampleDestinations)}
                                    selectedId={selectedDestination}
                                    onSelect={(d) => setSelectedDestination(d.id)}
                                />
                                {/* POI Discovery from poi_agent */}
                                <POIDiscoveryPanel
                                    pois={mockPOIs}
                                    destination="Tokyo, Japan"
                                    onAddToItinerary={(poi) => console.log('Add to itinerary:', poi)}
                                />

                                {/* Interactive Map from map_tool */}
                                <InteractiveMap
                                    markers={mockMapMarkers}
                                    routes={mockMapRoutes}
                                    onMarkerClick={(m) => console.log('Marker clicked:', m)}
                                />
                            </div>
                        )}

                        {/* Planning Mode - Flights & Hotels */}
                        {selectedDestination && !selectedFlight && (
                            <FlightSelectionPanel
                                flights={((agentOutputs.flight as FlightData[])?.length > 0 ? (agentOutputs.flight as FlightData[]) : sampleFlights)}
                                selectedFlightId={selectedFlight}
                                onSelectFlight={(f) => setSelectedFlight(f.id)}
                            />
                        )}

                        {selectedFlight && !selectedHotel && (
                            <HotelSelectionPanel
                                hotels={((agentOutputs.hotel as HotelData[])?.length > 0 ? (agentOutputs.hotel as HotelData[]) : sampleHotels)}
                                selectedHotelId={selectedHotel}
                                onSelectHotel={(h) => setSelectedHotel(h.id)}
                                hotelSelections={hotelSelections}
                                onHotelSelectionChange={(hotelId, selection) =>
                                    setHotelSelections((prev) => ({ ...prev, [hotelId]: selection }))
                                }
                            />
                        )}

                        {/* Booking Mode */}
                        {selectedHotel && bookingStep === 'select' && (
                            <div className="space-y-4">
                                <ReviewSummary
                                    outboundFlight={sampleFlights.find(f => f.id === selectedFlight)}
                                    travelers={2}
                                    hotels={(() => {
                                        const selected = sampleHotels.find(h => h.id === selectedHotel);
                                        if (!selected) return [] as any[];
                                        const roomCount = hotelSelections[selectedHotel!]?.roomCount ?? 1;
                                        const cityName = (agentOutputs.place && Array.isArray(agentOutputs.place) && agentOutputs.place[0]?.name) || sampleDestinations.find(d => d.id === selectedDestination!)?.name || 'Destination';
                                        return [{ city: cityName, hotel: selected, nights: 5, roomCount }];
                                    })()}
                                />
                                <PaymentMethodSelector
                                    selectedMethod={selectedPayment}
                                    onSelect={(m) => {
                                        setSelectedPayment(m);
                                        if (m === 'apple_pay') {
                                            // Simulate Apple Pay failure
                                            setBookingStep('error');
                                        } else {
                                            setBookingStep('processing');
                                            setTimeout(() => setBookingStep('confirmed'), 2000);
                                        }
                                    }}
                                />
                            </div>
                        )}

                        {bookingStep === 'error' && (
                            <PaymentError
                                error="Apple Pay is currently unavailable for this transaction. Please try a different payment method."
                                onRetry={() => setBookingStep('select')}
                                onChangeMethod={() => {
                                    setSelectedPayment(undefined);
                                    setBookingStep('select');
                                }}
                            />
                        )}

                        {bookingStep === 'confirmed' && (
                            <BookingConfirmation
                                bookingReference="VYG-2024-XK7M9"
                                onContinue={() => {
                                    // Move to pre-trip phase
                                    useSessionStore.setState({ currentPhase: 'pre-trip' });
                                }}
                            />
                        )}

                        <ProcessingPayment isVisible={bookingStep === 'processing'} />
                    </div>
                );

            case 'pre-trip':
                return (
                    <div className="space-y-6 max-w-4xl mx-auto">
                        {/* Trip Health Dashboard */}
                        <TripHealthDashboard categories={mockHealthCategories} />

                        {/* Active Alerts */}
                        <AlertStack alerts={mockAlerts} />

                        {/* Intelligence Briefing */}
                        <IntelligencePanel
                            items={mockIntelligence}
                            destination="Tokyo, Japan"
                        />

                        <CountdownWidget
                            tripStartDate={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}
                            destination="Tokyo, Japan"
                        />
                        <TravelChecklist items={defaultChecklistItems} />
                        <PackingList
                            items={[
                                { id: 'p1', name: 'Passport', category: 'Documents', packed: true },
                                { id: 'p2', name: 'Travel Insurance', category: 'Documents', packed: false },
                                { id: 'p3', name: 'Phone Charger', category: 'Electronics', packed: true },
                                { id: 'p4', name: 'Power Adapter', category: 'Electronics', packed: false },
                                { id: 'p5', name: 'Sunscreen', category: 'Toiletries', packed: false },
                            ]}
                        />
                        <DocumentReminder
                            documents={[
                                { id: 'd1', name: 'Passport', status: 'valid', expiryDate: 'Dec 2028' },
                                { id: 'd2', name: 'Travel Insurance', status: 'valid', expiryDate: 'Jan 2025' },
                            ]}
                        />

                        {/* Event Verification from event_booking_check */}
                        <EventVerificationPanel
                            events={mockEventBookings}
                            onVerify={(id) => console.log('Verify event:', id)}
                        />

                        {/* AI Itinerary from itinerary_agent */}
                        <ItineraryOutput itinerary={mockGeneratedItinerary} />
                    </div>
                );

            case 'in-trip':
                return (
                    <div className="space-y-6 max-w-4xl mx-auto">
                        <TripMonitor
                            flights={[
                                {
                                    flightNumber: 'SQ 11',
                                    airline: 'Singapore Airlines',
                                    departureAirport: 'SFO',
                                    arrivalAirport: 'NRT',
                                    scheduledDeparture: '10:30',
                                    scheduledArrival: '18:45',
                                    status: 'on_time',
                                    gate: 'A12',
                                    terminal: '1',
                                },
                            ]}
                            weather={{
                                condition: 'sunny',
                                temperature: 24,
                                location: 'Tokyo',
                                forecast: 'Clear skies expected all day',
                            }}
                            alerts={[
                                {
                                    id: 'alert-1',
                                    type: 'info',
                                    title: 'Gate Change',
                                    message: 'Your departure gate has been changed from A10 to A12.',
                                },
                            ]}
                        />
                        <TransitGuide
                            from="Narita Airport"
                            to="Park Hyatt Tokyo"
                            departBy="19:00"
                            arriveBy="20:30"
                            steps={[
                                { id: 's1', mode: 'train', instruction: 'Take Narita Express to Shinjuku', duration: '85 min', distance: '60 km' },
                                { id: 's2', mode: 'walk', instruction: 'Walk to Park Hyatt Tokyo', duration: '10 min', distance: '800m' },
                            ]}
                        />

                        {/* Dynamic Transit from day_of_agent */}
                        <DynamicTransit route={mockTransitRoute} />
                    </div>
                );

            case 'post-trip':
                return (
                    <div className="space-y-6 max-w-4xl mx-auto">
                        <TripRecap
                            destination="Tokyo, Japan"
                            dates="Dec 10 - Dec 17, 2024"
                            totalDays={7}
                            placesVisited={12}
                            photosCount={145}
                            highlights={['Shibuya Crossing', 'TeamLabs', 'Tsukiji Market', 'Senso-ji Temple']}
                            coverImage="https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80"
                        />
                        <FeedbackForm onSubmit={(feedback) => console.log('Feedback:', feedback)} />
                        <PreferenceCard
                            preferences={[
                                { category: 'Cuisine', items: ['Japanese', 'Sushi', 'Ramen'] },
                                { category: 'Activities', items: ['Museums', 'Walking Tours', 'Photography'] },
                                { category: 'Accommodation', items: ['Luxury', 'City Center', 'Pool'] },
                            ]}
                        />

                        {/* Learned Preferences from memorize */}
                        <PreferenceProfile preferences={mockLearnedPreferences} />
                    </div>
                );

            default:
                return <CalendarView />;
        }
    };

    return (
        <div className={cn("h-full flex flex-col", className)}>
            {/* Phase Navigator - Demo Mode */}
            <PhaseNavigator demoMode={true} className="m-4 mb-0" />

            {/* View Toggle */}
            <div className="flex items-center gap-2 p-4 border-b border-white/5">
                <button
                    onClick={() => setCanvasView('content')}
                    className={cn(
                        "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                        canvasView === 'content'
                            ? "bg-brand-indigo text-white"
                            : "bg-canvas-elevated text-text-secondary hover:text-text-primary"
                    )}
                >
                    {currentPhase === 'pre-booking' ? 'Discover' :
                        currentPhase === 'pre-trip' ? 'Prepare' :
                            currentPhase === 'in-trip' ? 'Monitor' : 'Recap'}
                </button>
                <button
                    onClick={() => setCanvasView('calendar')}
                    className={cn(
                        "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                        canvasView === 'calendar'
                            ? "bg-brand-indigo text-white"
                            : "bg-canvas-elevated text-text-secondary hover:text-text-primary"
                    )}
                >
                    Itinerary
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={canvasView}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {canvasView === 'content' ? renderPhaseContent() : <CalendarView />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
