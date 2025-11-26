import Image from 'next/image';
import FlightSearch from './components/FlightSearch';

export default function Home() {
  return (
    <main className="container flex flex-col items-center justify-center min-h-screen p-4">
      <div className="text-center mb-8 animate-fade-in">
        <div className="flex justify-center mb-4">
          <Image
            src="/logo.png"
            alt="Flight Lookup Logo"
            width={300}
            height={100}
            priority
            className="h-auto w-auto"
          />
        </div>
        <p className="text-gray">Real-time flight status and tracking</p>
      </div>
      <FlightSearch />
    </main>
  );
}
