'use client';

import { handleRestockSweet } from '@/lib/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PackagePlus } from 'lucide-react';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button size="sm" type="submit" disabled={pending}>
            <PackagePlus className="mr-2 h-4 w-4" />
            {pending ? 'Restocking...' : 'Restock'}
        </Button>
    )
}

export function RestockSweetForm({ sweetId }: { sweetId: string }) {
  const restockSweetWithId = handleRestockSweet.bind(null, sweetId);

  return (
    <form action={restockSweetWithId} className="flex items-center gap-2">
      <Input
        type="number"
        name="quantity"
        placeholder="Qty"
        className="h-9 w-20"
        min="1"
        required
      />
      <SubmitButton />
    </form>
  );
}
