'use client';

import { handleAddToCart } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from './ui/button';
import { ShoppingCart } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

function SubmitButton({ isSoldOut }: { isSoldOut: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className="w-full"
      disabled={isSoldOut || pending}
      aria-disabled={isSoldOut || pending}
    >
      {pending ? 'Adding...' : (
        <>
          <ShoppingCart className="mr-2 h-4 w-4" />
          Add to Cart
        </>
      )}
    </Button>
  );
}

export default function PurchaseButton({ sweetId, isSoldOut }: { sweetId: string, isSoldOut: boolean }) {
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();

  const addToCartAction = async () => {
    if (!user) {
        router.push('/login');
        return;
    }
    const result = await handleAddToCart(sweetId);
    if (result.success) {
      toast({
        title: 'Added to Cart!',
        description: result.message,
      });
    } else {
      toast({
        title: 'Could not add to cart',
        description: result.message,
        variant: 'destructive',
      });
    }
  };
  
  return (
    <form action={addToCartAction} className="w-full">
      <SubmitButton isSoldOut={isSoldOut} />
    </form>
  );
}
