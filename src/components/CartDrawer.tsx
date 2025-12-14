'use client';

import * as React from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, getDoc, getFirestore } from 'firebase/firestore';
import { CartItem as CartItemType } from '@/lib/definitions';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { removeFromCart } from '@/lib/actions';

function CartItemEntry({ item, userId }: { item: CartItemType; userId: string }) {
  const { toast } = useToast();

  const handleRemoveItem = async () => {
    const result = await removeFromCart(item.sweetId);
    if (result.success) {
        toast({
            title: 'Item Removed',
            description: `Removed ${item.sweet.name} from your cart.`,
        });
    } else {
        toast({
            title: 'Error',
            description: result.message,
            variant: 'destructive',
        });
    }
  };

  if (!item.sweet) {
    return null;
  }

  return (
    <div className="flex items-center gap-4 py-4">
      <Image
        src={item.sweet.imageUrl}
        alt={item.sweet.name}
        width={64}
        height={64}
        className="rounded-md object-cover"
      />
      <div className="flex-1">
        <p className="font-medium">{item.sweet.name}</p>
        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
      </div>
      <div className="text-right">
        <p className="font-medium">${(item.sweet.price * item.quantity).toFixed(2)}</p>
        <p className="text-sm text-muted-foreground">${item.sweet.price.toFixed(2)} each</p>
      </div>
      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={handleRemoveItem}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default function CartDrawer() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const cartColRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'cart');
  }, [user, firestore]);

  const { data: cartItems, isLoading: isCartLoading } = useCollection(cartColRef);

  const [sweets, setSweets] = React.useState<Record<string, any>>({});
  const [isSweetsLoading, setIsSweetsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!cartItems || cartItems.length === 0) return;

    const fetchSweets = async () => {
        setIsSweetsLoading(true);
        const db = getFirestore();
        const sweetIds = cartItems.map(item => item.sweetId);
        const newSweets: Record<string, any> = {};
        
        for (const id of sweetIds) {
            if (!sweets[id]) { // Only fetch if not already fetched
                const sweetDoc = await getDoc(doc(db, 'sweets', id));
                if (sweetDoc.exists()) {
                    newSweets[id] = { id: sweetDoc.id, ...sweetDoc.data() };
                }
            }
        }
        
        if (Object.keys(newSweets).length > 0) {
            setSweets(prev => ({...prev, ...newSweets}));
        }
        setIsSweetsLoading(false);
    };

    fetchSweets();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems]);

  const cartWithSweets: CartItemType[] = React.useMemo(() => {
    if (!cartItems) return [];
    return cartItems.map(item => ({
        ...item,
        sweet: sweets[item.sweetId],
    })).filter(item => item.sweet);
  }, [cartItems, sweets]);
  
  const isLoading = isUserLoading || isCartLoading || isSweetsLoading;
  
  const cartCount = cartWithSweets.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartWithSweets.reduce((acc, item) => acc + item.sweet.price * item.quantity, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <ShoppingCart className="h-5 w-5" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {cartCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Your Cart</SheetTitle>
          <SheetDescription>Review your items before checking out.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto -mx-6 px-6">
          {isLoading ? (
            <p>Loading cart...</p>
          ) : !user ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="h-20 w-20 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Please log in to see your cart.</p>
            </div>
          ) : cartWithSweets.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="h-20 w-20 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Your cart is empty.</p>
            </div>
          ) : (
            <div className="divide-y">
              {cartWithSweets.map((item) => (
                <CartItemEntry key={item.sweetId} item={item} userId={user.uid} />
              ))}
            </div>
          )}
        </div>
        {user && (
          <SheetFooter className="mt-auto">
            <div className="w-full space-y-4">
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <Button className="w-full" size="lg" disabled={cartWithSweets.length === 0 || isLoading}>
                Checkout
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
