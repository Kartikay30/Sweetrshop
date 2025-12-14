import Link from 'next/link';
import { Button } from './ui/button';
import { Candy, ShieldCheck } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Candy className="h-6 w-6 text-primary" />
          <span className="font-bold font-headline text-lg sm:inline-block">
            SweetSpot
          </span>
        </Link>
        <nav className="flex flex-1 items-center space-x-6 text-sm font-medium">
          <Link
            href="/"
            className="text-foreground/60 transition-colors hover:text-foreground/80"
          >
            Sweets
          </Link>
          <Link
            href="/admin"
            className="text-foreground/60 transition-colors hover:text-foreground/80"
          >
            Admin
          </Link>
        </nav>
        <div className="flex items-center justify-end space-x-4">
          <Button variant="ghost" asChild>
            <Link href="/admin">
              <ShieldCheck className="mr-2 h-4 w-4" />
              Admin Panel
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
