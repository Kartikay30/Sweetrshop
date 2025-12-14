'use client';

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
import { useEffect, useState } from 'react';
import { CartItem } from '@/lib/definitions';
import { getCart } from '@/lib/data';
import Image from 'next/image';

function CartItemEntry({ item }: { item: CartItem }) {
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
                <p className="text-sm text-muted-foreground">
                    Qty: {item.quantity}
                </p>
            </div>
            <div className="text-right">
                <p className="font-medium">
                    ${(item.sweet.price * item.quantity).toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground">
                    ${item.sweet.price.toFixed(2)} each
                </p>
            </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}

export default function CartDrawer() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCart() {
      setIsLoading(true);
      const cartItems = await getCart();
      setCart(cartItems);
      setIsLoading(false);
    }
    loadCart();
  }, []);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.sweet.price * item.quantity, 0);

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
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Your Cart</SheetTitle>
          <SheetDescription>
            Review your items before checking out.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto -mx-6 px-6">
          {isLoading ? (
            <p>Loading...</p>
          ) : cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
                 <ShoppingCart className="h-20 w-20 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">Your cart is empty.</p>
            </div>
          ) : (
            <div className="divide-y">
                {cart.map((item) => (
                    <CartItemEntry key={item.sweetId} item={item} />
                ))}
            </div>
          )}
        </div>
        <SheetFooter className="mt-auto">
            <div className="w-full space-y-4">
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>${cartTotal.toFixed(2)}</span>
                </div>
                <Button className="w-full" size="lg" disabled={cart.length === 0}>
                    Checkout
                </Button>
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
