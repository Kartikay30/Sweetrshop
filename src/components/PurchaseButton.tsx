'use client';

import { handlePurchase } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from './ui/button';
import { ShoppingCart } from 'lucide-react';
import { useFormStatus } from 'react-dom';

function SubmitButton({ isSoldOut }: { isSoldOut: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className="w-full"
      disabled={isSoldOut || pending}
      aria-disabled={isSoldOut || pending}
    >
      {pending ? 'Processing...' : (
        <>
          <ShoppingCart className="mr-2 h-4 w-4" />
          Purchase
        </>
      )}
    </Button>
  );
}

export default function PurchaseButton({ sweetId, isSoldOut }: { sweetId: string, isSoldOut: boolean }) {
  const { toast } = useToast();

  const purchaseAction = async () => {
    const result = await handlePurchase(sweetId);
    if (result.success) {
      toast({
        title: 'Purchase Successful!',
        description: result.message,
      });
    } else {
      toast({
        title: 'Purchase Failed',
        description: result.message,
        variant: 'destructive',
      });
    }
  };
  
  return (
    <form action={purchaseAction} className="w-full">
      <SubmitButton isSoldOut={isSoldOut} />
    </form>
  );
}
