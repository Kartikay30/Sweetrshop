'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { handleAddSweet } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Saving...' : 'Save New Sweet'}
    </Button>
  );
}

export function AddSweetForm({ onFormSubmit }: { onFormSubmit: () => void }) {
  const initialState = { message: '', errors: {} };
  const [state, dispatch] = useFormState(handleAddSweet, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.message.includes('Successfully')) {
      toast({
        title: 'Success!',
        description: state.message,
      });
      onFormSubmit();
    } else if (state.message) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
  }, [state, toast, onFormSubmit]);

  return (
    <form action={dispatch} className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" placeholder="Chocolate Lava Cake" />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="category">Category</Label>
        <Input id="category" name="category" placeholder="Cake" />
        {state.errors?.category && <p className="text-sm text-destructive">{state.errors.category}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Price</Label>
          <Input id="price" name="price" type="number" step="0.01" placeholder="9.99" />
          {state.errors?.price && <p className="text-sm text-destructive">{state.errors.price}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input id="quantity" name="quantity" type="number" placeholder="50" />
          {state.errors?.quantity && <p className="text-sm text-destructive">{state.errors.quantity}</p>}
        </div>
      </div>
      <SubmitButton />
    </form>
  );
}
