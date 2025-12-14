import { getSweets } from '@/lib/data';
import { Sweet } from '@/lib/definitions';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import SearchBar from '@/components/SearchBar';
import { Suspense } from 'react';
import PurchaseButton from '@/components/PurchaseButton';

function SweetCard({ sweet }: { sweet: Sweet }) {
  const isSoldOut = sweet.quantity === 0;

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <Image
            src={sweet.imageUrl}
            alt={sweet.name}
            fill
            className="object-cover"
            data-ai-hint={sweet.imageHint}
          />
           {isSoldOut && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="text-lg">SOLD OUT</Badge>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl font-headline mb-2">{sweet.name}</CardTitle>
          <Badge variant="secondary">{sweet.category}</Badge>
        </div>
        <p className="text-2xl font-bold text-primary">${sweet.price.toFixed(2)}</p>
        <p className="text-sm text-muted-foreground mt-2">
          {sweet.quantity} in stock
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <PurchaseButton sweetId={sweet.id} isSoldOut={isSoldOut} />
      </CardFooter>
    </Card>
  );
}

async function SweetsList({ query, category }: { query: string, category: string }) {
  const sweets = await getSweets({ query, category });

  if (sweets.length === 0) {
    return (
      <div className="text-center col-span-full py-16">
        <p className="text-2xl text-muted-foreground">No sweets found. Try a different search!</p>
      </div>
    );
  }

  return (
    <>
      {sweets.map((sweet) => (
        <SweetCard key={sweet.id} sweet={sweet} />
      ))}
    </>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    category?: string;
  };
}) {
  const query = searchParams?.query || '';
  const category = searchParams?.category || '';

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold font-headline text-primary tracking-tight">
          Welcome to SweetSpot
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          Discover our collection of handcrafted sweets
        </p>
      </header>

      <div className="mb-8">
        <SearchBar />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <Suspense fallback={<p>Loading sweets...</p>}>
          <SweetsList query={query} category={category} />
        </Suspense>
      </div>
    </div>
  );
}
