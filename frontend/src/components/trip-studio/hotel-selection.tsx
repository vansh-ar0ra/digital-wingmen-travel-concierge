import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { MapPin, Check, CaretRight, Star, Bed } from "@phosphor-icons/react";

// Shared types for hotels and rooms
export type RoomType = "Single Room" | "Double Bed" | "Family Space Room" | "Suite";

export interface HotelData {
    id: string;
    name: string;
    image: string;
    address: string;
    amenities: string[];
    rating: number;
    reviewCount: number;
    pricePerNight: number;
    distanceFromCenter?: string;
}

export interface RoomData {
    id: string;
    name: string;
    description: string;
    bedType: string;
    maxGuests: number;
    pricePerNight: number;
    available: boolean;
    amenities: string[];
}

export interface SelectedHotelSummary {
    cityName?: string;
    hotelId: string;
    hotelName: string;
    pricePerNight: number;
    dateRange?: { start: string; end: string };
    days?: number;
    roomType: RoomType;
    roomCount: number;
    totalPrice: number;
}

const amenityIcons: Record<string, React.ComponentType<any>> = {
    wifi: (props: any) => <MapPin {...props} />, // placeholder icon
    pool: (props: any) => <CaretRight {...props} />, // placeholder icon
    breakfast: (props: any) => <Check {...props} />, // placeholder icon
};

// Simple deterministic highlights generator per hotel for demo
function getHighlightsForHotel(hotel: Pick<HotelData, "id" | "name">) {
    const key = Array.from((hotel.id || hotel.name)).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const prosPool = [
        "Near restaurants",
        "Quiet rooms",
        "Mountain views",
        "Spa & wellness",
        "Close to trails",
        "Balcony or patio",
        "Comfortable bedding",
        "Quality dining",
    ];
    const consPool = [
        "Can be busy",
        "Limited parking",
        "Far from station",
        "Older interiors",
        "Small bathrooms",
    ];
    const pick = (pool: string[], count: number, seed: number) => {
        const res: string[] = [];
        let i = seed % pool.length;
        for (let c = 0; c < count; c++) {
            res.push(pool[i % pool.length]);
            i += 3;
        }
        return Array.from(new Set(res));
    };
    const pros = pick(prosPool, 3, key);
    let cons = pick(consPool, 2, key + 7);

    // Specific adjustment for Grand Hotel Zermatterhof
    if (hotel.name === "Grand Hotel Zermatterhof" || hotel.id === "hotel-1") {
        cons = cons.filter((c) => c !== "Small bathrooms");
        if (!cons.includes("Limited breakfast")) cons.push("Limited breakfast");
    }

    return { pros, cons };
}

interface HotelCardProps {
    hotel: HotelData;
    isSelected?: boolean;
    onSelect?: (hotel: HotelData) => void;
    selection?: { roomCount: number; roomType: RoomType };
    onSelectionChange?: (hotelId: string, selection: { roomCount: number; roomType: RoomType }) => void;
    isFeatured?: boolean;
}

export function HotelCard({ hotel, isSelected = false, onSelect, selection, onSelectionChange, isFeatured = false }: HotelCardProps) {
    const highlights = React.useMemo(() => getHighlightsForHotel(hotel), [hotel]);
    const [roomCount, setRoomCount] = React.useState(selection?.roomCount ?? 1);
    const [roomType, setRoomType] = React.useState<RoomType>(selection?.roomType ?? "Double Bed");

    React.useEffect(() => {
        setRoomCount(selection?.roomCount ?? 1);
        setRoomType(selection?.roomType ?? "Double Bed");
    }, [selection]);

    const handleCountChange = (value: number) => {
        const v = Math.max(1, Math.min(10, Math.floor(value || 1)));
        setRoomCount(v);
        onSelectionChange?.(hotel.id, { roomCount: v, roomType });
    };

    const handleTypeChange = (value: RoomType) => {
        setRoomType(value);
        onSelectionChange?.(hotel.id, { roomCount, roomType: value });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            onClick={() => onSelect?.(hotel)}
            className={cn(
                "relative flex items-start gap-3 p-2 rounded-xl cursor-pointer transition-all duration-200",
                "border-2",
                isSelected ? "border-brand-indigo bg-brand-indigo/10" : "border-white/10 bg-canvas-elevated hover:border-white/20"
            )}
        >
            {isSelected && (
                <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-brand-indigo flex items-center justify-center">
                    <Check className="h-3 w-3 text-white" weight="bold" />
                </div>
            )}
            <div className="grid grid-cols-3 gap-4 w-full">
                {/* Left column: Image + Details + Price */}
                <div className="col-span-1 flex items-start gap-3">
                    <div className="relative h-40 w-32 flex-shrink-0 rounded-lg overflow-hidden">
                        <Image
                            src={hotel.image}
                            alt={hotel.name}
                            fill
                            sizes="128px"
                            className="object-cover"
                            priority={false}
                        />
                    </div>
                    <div className="flex-1 flex flex-col h-full">
                        <div>
                            <h3 className="font-semibold text-text-primary leading-tight">{hotel.name}</h3>
                            <div className="flex items-center gap-1.5 mt-1 text-sm text-text-secondary">
                                <MapPin className="h-4 w-4 flex-shrink-0" />
                                <span className="line-clamp-1">{hotel.address}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5">
                                {hotel.amenities.slice(0, 3).map((amenity) => {
                                    const Icon = amenityIcons[amenity.toLowerCase()] || Bed;
                                    const IconComp = Icon as any;
                                    return (
                                        <div key={amenity} className="flex items-center gap-1.5 text-xs text-text-tertiary">
                                            <IconComp className="h-3.5 w-3.5" />
                                            <span className="capitalize">{amenity}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="mt-2">
                            <span className="text-xl font-bold text-text-primary">${hotel.pricePerNight}</span>
                            <span className="text-sm text-text-tertiary">/night</span>
                        </div>
                    </div>
                </div>

                {/* Middle column: Pros + Cons */}
                <div className="col-span-1 space-y-2">
                    <div>
                        <div className="text-sm font-medium text-emerald-300/90 mb-1">Pros</div>
                        <ul className="space-y-0.5">
                            {highlights.pros.map((p) => (
                                <li key={`pro-${p}`} className="flex items-center gap-1.5 text-sm text-text-secondary">
                                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                                    <span className="leading-tight">{p}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <div className="text-sm font-medium text-rose-300/90 mb-1">Cons</div>
                        <ul className="space-y-0.5">
                            {highlights.cons.map((c) => (
                                <li key={`con-${c}`} className="flex items-center gap-1.5 text-sm text-text-secondary">
                                    <CaretRight className="h-3.5 w-3.5 text-rose-300" />
                                    <span className="leading-tight">{c}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right column: Rating + Controls + Distance */}
                <div className="col-span-1 flex flex-col justify-between">
                    <div className="space-y-2">
                        <div className="flex items-center justify-end gap-1 flex-shrink-0 pt-0.5">
                            {isFeatured && (
                                <div className="flex items-center gap-1 mr-2">
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs">Best Seller</span>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs">Recommended</span>
                                </div>
                            )}
                            <Star className="h-4 w-4 text-amber-400" weight="fill" />
                            <span className="text-sm font-medium text-text-primary">{hotel.rating}</span>
                            <span className="text-xs text-text-tertiary">({hotel.reviewCount})</span>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-text-tertiary">Rooms</label>
                            <div className="flex items-center justify-between bg-white/5 rounded-md p-1 mt-1">
                                <button onClick={(e) => { e.stopPropagation(); handleCountChange(roomCount - 1); }} className="px-2 py-0.5 rounded text-text-secondary hover:bg-white/10">-</button>
                                <input type="number" value={roomCount} onClick={(e) => e.stopPropagation()} onChange={(e) => handleCountChange(parseInt(e.target.value, 10))} className="w-8 text-center bg-transparent text-sm font-medium text-text-primary focus:outline-none" />
                                <button onClick={(e) => { e.stopPropagation(); handleCountChange(roomCount + 1); }} className="px-2 py-0.5 rounded text-text-secondary hover:bg-white/10">+</button>
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-text-tertiary">Room type</label>
                            <div className="relative mt-1">
                                <select value={roomType} onClick={(e) => e.stopPropagation()} onChange={(e) => handleTypeChange(e.target.value as RoomType)} className="w-full appearance-none bg-white/5 rounded-md px-2 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-indigo/50">
                                    <option>Single Room</option>
                                    <option>Double Bed</option>
                                    <option>Family Space Room</option>
                                    <option>Suite</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-text-tertiary">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                    {hotel.distanceFromCenter && (
                        <div className="text-xs text-text-tertiary text-right">{hotel.distanceFromCenter} from center</div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

interface RoomCardProps {
    room: RoomData;
    isSelected?: boolean;
    onSelect?: (room: RoomData) => void;
}

export function RoomCard({ room, isSelected = false, onSelect }: RoomCardProps) {
    return (
        <motion.div
            whileHover={{ scale: room.available ? 1.02 : 1 }}
            onClick={() => room.available && onSelect?.(room)}
            className={cn(
                "relative p-4 rounded-xl transition-all duration-200",
                "border-2",
                !room.available && "opacity-50 cursor-not-allowed",
                room.available && !isSelected && "border-white/10 bg-canvas-elevated hover:border-white/20 cursor-pointer",
                isSelected && "border-brand-indigo bg-brand-indigo/10"
            )}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h4 className="font-medium text-text-primary">{room.name}</h4>
                        {!room.available && <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs">Sold Out</span>}
                    </div>
                    <p className="text-sm text-text-secondary mt-1">{room.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-text-tertiary">
                        <div className="flex items-center gap-1">
                            <Bed className="h-3.5 w-3.5" />
                            <span>{room.bedType}</span>
                        </div>
                        <span>•</span>
                        <span>Up to {room.maxGuests} guests</span>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-lg font-bold text-brand-indigo">${room.pricePerNight}</div>
                    <div className="text-xs text-text-tertiary">per night</div>
                </div>
            </div>
            {isSelected && (
                <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-brand-indigo flex items-center justify-center">
                    <Check className="h-3 w-3 text-white" weight="bold" />
                </div>
            )}
        </motion.div>
    );
}

interface HotelSelectionPanelProps {
    hotels: HotelData[];
    rooms?: RoomData[];
    selectedHotelId?: string;
    selectedRoomId?: string;
    onSelectHotel?: (hotel: HotelData) => void;
    onSelectRoom?: (room: RoomData) => void;
    isLoading?: boolean;
    className?: string;
    renderHeader?: boolean;
    renderHotelList?: boolean;
    hotelSelections?: Record<string, { roomCount: number; roomType: RoomType }>;
    onHotelSelectionChange?: (hotelId: string, selection: { roomCount: number; roomType: RoomType }) => void;
    // Optional context from parent for summary generation
    cityName?: string;
    dateRange?: { start: string; end: string };
    numDays?: number;
    onSelectionSummaryChange?: (summary: SelectedHotelSummary) => void;
}

export function HotelSelectionPanel({
    hotels,
    rooms,
    selectedHotelId,
    selectedRoomId,
    onSelectHotel,
    onSelectRoom,
    isLoading = false,
    className,
    renderHeader = true,
    renderHotelList = true,
    hotelSelections,
    onHotelSelectionChange,
    cityName,
    dateRange,
    numDays,
    onSelectionSummaryChange,
}: HotelSelectionPanelProps) {
    const computeDays = React.useCallback(() => {
        if (typeof numDays === "number" && numDays > 0) return numDays;
        if (dateRange?.start && dateRange?.end) {
            const start = new Date(dateRange.start);
            const end = new Date(dateRange.end);
            const msPerDay = 1000 * 60 * 60 * 24;
            const diff = Math.ceil((end.getTime() - start.getTime()) / msPerDay);
            return diff > 0 ? diff : 1;
        }
        return 1;
    }, [dateRange?.start, dateRange?.end, numDays]);

    React.useEffect(() => {
        if (!onSelectionSummaryChange || !selectedHotelId) return;
        const hotel = hotels.find((h) => h.id === selectedHotelId);
        if (!hotel) return;
        const selection = hotelSelections?.[selectedHotelId] ?? { roomCount: 1, roomType: "Double Bed" as RoomType };
        const days = computeDays();
        const totalPrice = hotel.pricePerNight * selection.roomCount * days;
        const summary: SelectedHotelSummary = {
            cityName,
            hotelId: hotel.id,
            hotelName: hotel.name,
            pricePerNight: hotel.pricePerNight,
            dateRange,
            days,
            roomType: selection.roomType,
            roomCount: selection.roomCount,
            totalPrice,
        };
        onSelectionSummaryChange(summary);
    }, [onSelectionSummaryChange, selectedHotelId, hotels, hotelSelections, cityName, dateRange, computeDays]);

    return (
        <div className={cn("space-y-4", className)}>
            {renderHeader && (
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Bed className="h-5 w-5 text-brand-indigo" weight="fill" />
                        <h2 className="text-lg font-semibold text-text-primary">Select Hotel</h2>
                    </div>
                    {hotels.length > 0 && <span className="text-sm text-text-secondary">{hotels.length} options</span>}
                </div>
            )}
            {renderHotelList && isLoading && (
                <div className="flex items-center justify-center py-8">
                    <div className="flex items-center gap-2 text-text-secondary">
                        <Bed className="h-5 w-5 animate-pulse" />
                        <span>Searching hotels...</span>
                    </div>
                </div>
            )}
            {renderHotelList && !isLoading && (
                <div className="space-y-3">
                    <AnimatePresence>
                        {hotels.map((hotel, index) => (
                            <motion.div key={hotel.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ delay: index * 0.05 }}>
                                <HotelCard hotel={hotel} isSelected={hotel.id === selectedHotelId} onSelect={onSelectHotel} selection={hotelSelections?.[hotel.id]} onSelectionChange={onHotelSelectionChange} isFeatured={index === 0} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
            {selectedHotelId && rooms && rooms.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3 }} className="space-y-3">
                    <h3 className="text-sm font-medium text-text-secondary">Choose Your Room</h3>
                    {rooms.map((room) => (
                        <RoomCard key={room.id} room={room} isSelected={room.id === selectedRoomId} onSelect={onSelectRoom} />
                    ))}
                </motion.div>
            )}
        </div>
    );
}
