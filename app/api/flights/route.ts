import { NextResponse } from 'next/server';
import { Flight } from '@/app/lib/types';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');

    if (!query) {
        return NextResponse.json([]);
    }

    const API_KEY = process.env.AVIATIONSTACK_API_KEY;

    if (!API_KEY) {
        return NextResponse.json(
            { error: 'Server configuration error: API key missing' },
            { status: 500 }
        );
    }

    try {
        // Aviationstack free tier only supports HTTP
        const res = await fetch(
            `http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&flight_iata=${query}`
        );

        if (!res.ok) {
            throw new Error(`API responded with status ${res.status}`);
        }

        const data = await res.json();

        if (!data.data || !Array.isArray(data.data)) {
            return NextResponse.json([]);
        }

        const flights: Flight[] = data.data.map((item: any) => {
            let status: Flight['status'] = 'On Time';
            const apiStatus = (item.flight_status || '').toLowerCase();

            if (apiStatus === 'cancelled') {
                status = 'Cancelled';
            } else if (
                apiStatus === 'incident' ||
                apiStatus === 'diverted' ||
                (item.departure.delay && item.departure.delay > 15)
            ) {
                status = 'Delayed';
            } else if (apiStatus === 'landed') {
                status = 'Arrived';
            }

            return {
                id: `${item.flight.iata}-${item.departure.scheduled}`,
                flightNumber: item.flight.iata,
                airline: item.airline.name,
                startTime: item.departure.scheduled,
                endTime: item.arrival.scheduled,
                startLocation: item.departure.iata,
                endLocation: item.arrival.iata,
                startTimeZone: item.departure.timezone || 'UTC',
                endTimeZone: item.arrival.timezone || 'UTC',
                status: status,
            };
        });

        return NextResponse.json(flights);
    } catch (error) {
        console.error('Error fetching flights:', error);
        return NextResponse.json(
            { error: 'Failed to fetch flight data' },
            { status: 500 }
        );
    }
}
