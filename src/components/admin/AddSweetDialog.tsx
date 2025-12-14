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
import { PlusCircle } from 'lucide-react';
import { AddSweetForm } from './AddSweetForm';
import { useState } from 'react';

export function AddSweetDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Sweet
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Sweet</DialogTitle>
          <DialogDescription>
            Fill in the details for the new sweet. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <AddSweetForm onFormSubmit={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
