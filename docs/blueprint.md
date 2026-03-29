# **App Name**: QuickServe

## Core Features:

- Customer Service Booking: Customers can select a service category, provide a job description (with optional AI assistance), and request an expert. The system then assigns the closest available expert.
- Expert Job Management & Availability: Experts can toggle their online/offline availability, accept or decline new job requests, and update their status (e.g., 'en route', 'job started', 'job completed').
- Real-time Job Tracking: During an active booking, both customers and experts can view real-time location updates of the expert and monitor the overall job progress.
- Secure OTP Verification: An OTP (One-Time Password) Safety Lock system is used to securely verify the start and completion of a service by both the customer and the expert.
- Post-Service Rating & Feedback: After a service is completed and verified, both customers and experts can submit ratings and provide textual feedback for each other.
- Dual-Mode AI Assistant Tool: An integrated AI assistant (Whisper/OpenRouter) helps customers articulate job details and guides experts with troubleshooting. Users can toggle between AI-assisted and manual modes for data input.
- Real-time In-App Chat: Customers and experts can communicate securely in real-time through a 1:1 chat interface specifically tied to an active booking, supporting text messages and image sharing.

## Style Guidelines:

- Primary color: A muted yet vibrant indigo (#7533E0) symbolizing innovation and premium service. This provides strong contrast on a light background.
- Background color: A very light, desaturated lavender (#F0EDF6), giving a soft, airy canvas that complements the Glassmorphism overlays and helps maintain readability.
- Accent color: A dynamic, slightly brighter blue-violet (#7F82FF), used to highlight interactive elements, calls to action, and convey urgency without being overwhelming.
- Body and headline font: 'Inter' (grotesque-style sans-serif) for its modern, clean, and highly legible appearance, suitable for diverse text lengths and technical content.
- Use a cohesive set of soft, outline-based icons with subtle glowing effects to align with the Glassmorphism and Neumorphism aesthetic. AI-specific elements should feature a distinct glowing icon.
- Employ a 'Lavender Premium' design featuring Glassmorphism backgrounds (e.g., `bg-indigo-50/50` with `backdrop-blur-xl`) for transparent overlays and soft Neumorphism for cards and buttons, providing depth and tactile feedback. Layouts will be responsive, adapting to web and mobile views with Tailwind CSS.
- Implement smooth micro-animations throughout the UI for state changes, navigation transitions, and interactive elements. This includes soft fades, slides, animated typing indicators in chat, and subtle glows on hover/focus to enhance the premium feel.