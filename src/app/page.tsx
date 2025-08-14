import PlacementDashboard from '@/components/placement-dashboard';
import { Logo } from '@/components/icons';

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center space-x-4">
          <div className="flex gap-3 items-center">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-primary font-headline">
              PlacementPilot
            </h1>
          </div>
        </div>
      </header>
      <main className="container py-4 md:py-8">
        <PlacementDashboard />
      </main>
    </div>
  );
}
