import { Navbar } from '@/components/layout/Navbar';
import { BookingWizard } from '@/components/booking/BookingWizard';

export default function CreateBookingPage() {
  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">New Request</h1>
            <p className="text-muted-foreground">Follow the AI-guided steps to book your expert instantly.</p>
          </header>
          <BookingWizard />
        </div>
      </div>
    </div>
  );
}