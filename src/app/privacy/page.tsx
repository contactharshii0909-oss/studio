import { Navbar } from '@/components/layout/Navbar';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="pt-32 px-6">
        <div className="max-w-4xl mx-auto glass neumorphic p-12 rounded-3xl">
          <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
          
          <div className="prose prose-indigo max-w-none space-y-8 text-muted-foreground">
            <section>
              <h2 className="text-2xl font-bold text-foreground">1. Precise Location Disclosure</h2>
              <p>
                To provide efficient expert matching, QuickServe collects precise GPS location data from both customers (at booking creation) 
                and experts (when online or on an active job). Location data for experts is shared with the customer during an active booking 
                to enable live tracking.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground">2. Neural Processing Notice</h2>
              <p>
                Voice and text descriptions provided during the booking flow are processed using advanced AI models (Whisper/OpenRouter) 
                to generate structured summaries. All raw audio and text used for this specific neural processing are anonymized 
                after 30 days and removed from active production databases.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground">3. OTP Safety Lock</h2>
              <p>
                For your security, services start and end only after a mutual OTP verification. This ensures that only the authorized expert 
                enters your premises and that the job is confirmed as finished before payment is finalized.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-foreground">4. Dual-Mode Privacy</h2>
              <p>
                Users can toggle "Manual Mode" at any time to opt-out of AI-assisted features. In manual mode, your descriptions 
                are stored only as raw text for human experts and are not passed through AI summarization pipelines.
              </p>
            </section>

            <div className="pt-8 border-t border-white/20 text-xs italic">
              Last updated: October 2023. QuickServe is committed to data minimization and user sovereignty.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}