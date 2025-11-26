export interface Flight {
  id: string;
  flightNumber: string;
  airline: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  startLocation: string; // IATA code or City
  endLocation: string; // IATA code or City
  startTimeZone: string;
  endTimeZone: string;
  status: 'On Time' | 'Delayed' | 'Cancelled' | 'Arrived';
}
