'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import { Sweet } from '@/lib/definitions';
import { useFormState, useFormStatus } from 'react-dom';
import { handleUpdateSweet } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Saving Changes...' : 'Save Changes'}
    </Button>
  );
}

function EditSweetForm({ sweet, onFormSubmit }: { sweet: Sweet, onFormSubmit: () => void }) {
  const initialState = { message: '', errors: {} };
  const updateSweetWithId = handleUpdateSweet.bind(null, sweet.id);
  const [state, dispatch] = useFormState(updateSweetWithId, initialState);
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
        <Input id="name" name="name" defaultValue={sweet.name} />
        {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="category">Category</Label>
        <Input id="category" name="category" defaultValue={sweet.category} />
        {state.errors?.category && <p className="text-sm text-destructive">{state.errors.category}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Price</Label>
          <Input id="price" name="price" type="number" step="0.01" defaultValue={sweet.price} />
          {state.errors?.price && <p className="text-sm text-destructive">{state.errors.price}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input id="quantity" name="quantity" type="number" defaultValue={sweet.quantity} />
          {state.errors?.quantity && <p className="text-sm text-destructive">{state.errors.quantity}</p>}
        </div>
      </div>
      <SubmitButton />
    </form>
  );
}

export function EditSweetDialog({ sweet }: { sweet: Sweet }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Edit className="h-4 w-4" />
          <span className="sr-only">Edit Sweet</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit {sweet.name}</DialogTitle>
          <DialogDescription>
            Make changes to this sweet. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <EditSweetForm sweet={sweet} onFormSubmit={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
