'use client';

import { useState } from 'react';
import { Flight } from '@/app/lib/types';

export default function FlightSearch() {
    const [query, setQuery] = useState('');
    const [flights, setFlights] = useState<Flight[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setFlights([]);
        try {
            const res = await fetch(`/api/flights?query=${encodeURIComponent(query)}`);
            if (res.ok) {
                const data = await res.json();
                setFlights(data);
            }
        } catch (error) {
            console.error('Failed to fetch flights', error);
        } finally {
            setLoading(false);
            setHasSearched(true);
        }
    };

    const formatTime = (isoString: string, timeZone: string) => {
        try {
            return new Date(isoString).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone,
                timeZoneName: 'short'
            });
        } catch (e) {
            return new Date(isoString).toLocaleTimeString();
        }
    };

    const formatDate = (isoString: string) => {
        return new Date(isoString).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
    };

    return (
        <div className="w-full" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <form onSubmit={handleSearch} className="glass-card p-6 mb-4 animate-fade-in">
                <h2 className="text-lg font-bold mb-4 text-center">Find Your Flight</h2>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Enter flight number (e.g., AA123)"
                        className="input-field"
                    />
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            <div className="flex flex-col gap-4">
                {hasSearched && flights.length === 0 && !loading && (
                    <div className="glass-card p-6 text-center animate-fade-in">
                        <p className="text-gray">No flights found for "{query}"</p>
                    </div>
                )}

                {flights.map((flight) => (
                    <div key={flight.id} className="glass-card p-6 animate-fade-in">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-lg font-bold">{flight.airline}</h3>
                                <p className="text-primary font-bold">{flight.flightNumber}</p>
                            </div>
                            <div className="text-sm font-bold px-3 py-1 rounded-full" style={{
                                backgroundColor: flight.status === 'On Time' ? 'rgba(34, 197, 94, 0.2)' :
                                    flight.status === 'Delayed' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                color: flight.status === 'On Time' ? '#4ade80' :
                                    flight.status === 'Delayed' ? '#facc15' : '#f87171'
                            }}>
                                {flight.status}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <p className="text-gray text-sm">Departure</p>
                                <p className="text-lg font-bold">{flight.startLocation}</p>
                                <p className="">{formatTime(flight.startTime, flight.startTimeZone)}</p>
                                <p className="text-sm text-gray">{formatDate(flight.startTime)}</p>
                            </div>
                            <div className="text-right" style={{ textAlign: 'right' }}>
                                <p className="text-gray text-sm">Arrival</p>
                                <p className="text-lg font-bold">{flight.endLocation}</p>
                                <p className="">{formatTime(flight.endTime, flight.endTimeZone)}</p>
                                <p className="text-sm text-gray">{formatDate(flight.endTime)}</p>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-sm text-gray">
                            <span>{flight.startTimeZone}</span>
                            <span>&rarr;</span>
                            <span>{flight.endTimeZone}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
