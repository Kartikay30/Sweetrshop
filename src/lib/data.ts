'use server';

import { getAuth } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  runTransaction,
  query,
  where,
  increment,
  getFirestore,
} from 'firebase/firestore';
import { Sweet, CartItem } from './definitions';
import { initializeFirebase } from '@/firebase';

// This is a mock database. In a real app, you would fetch from Firestore.
// The Firestore logic is not fully implemented here for brevity.
const mockSweets: Sweet[] = [
    { id: '1', name: 'Chocolate Truffles', category: 'Chocolate', price: 12.99, quantity: 25, imageUrl: 'https://picsum.photos/seed/1/400/300', imageHint: 'chocolate truffles' },
    { id: '2', name: 'Gummy Bears', category: 'Candy', price: 5.99, quantity: 50, imageUrl: 'https://picsum.photos/seed/2/400/300', imageHint: 'gummy bears' },
    { id: '3', name: 'French Macarons', category: 'Pastry', price: 15.00, quantity: 15, imageUrl: 'https://picsum.photos/seed/3/400/300', imageHint: 'french macarons' },
    { id: '4', name: 'Vanilla Cupcake', category: 'Cake', price: 3.50, quantity: 30, imageUrl: 'https://picsum.photos/seed/4/400/300', imageHint: 'frosted cupcake' },
    { id: '5', name: 'Rainbow Lollipop', category: 'Candy', price: 2.00, quantity: 100, imageUrl: 'https://picsum.photos/seed/5/400/300', imageHint: 'swirl lollipop' },
    { id: '6', name: 'NY Cheesecake', category: 'Cake', price: 6.50, quantity: 10, imageUrl: 'https://picsum.photos/seed/6/400/300', imageHint: 'slice cheesecake' },
    { id: '7', name: 'Butter Croissant', category: 'Pastry', price: 4.00, quantity: 0, imageUrl: 'https://picsum.photos/seed/7/400/300', imageHint: 'butter croissant' },
    { id: '8', name: 'Glazed Donut', category: 'Pastry', price: 2.50, quantity: 40, imageUrl: 'https://picsum.photos/seed/8/400/300', imageHint: 'glazed donut' },
    { id: '9', name: 'Red Velvet Slice', category: 'Cake', price: 7.00, quantity: 12, imageUrl: 'https://picsum.photos/seed/9/400/300', imageHint: 'red velvet' },
    { id: '10', name: 'Assorted Cookies', category: 'Cookie', price: 8.99, quantity: 35, imageUrl: 'https://picsum.photos/seed/10/400/300', imageHint: 'assorted cookies' },
];

function getDb() {
  return initializeFirebase().firestore;
}

export async function getSweets(filters: { query?: string, category?: string } = {}): Promise<Sweet[]> {
  const db = getDb();
  const sweetsCol = collection(db, 'sweets');
  
  let q = query(sweetsCol);

  // In a real app, you'd add Firestore query filters here based on `filters.query` and `filters.category`
  // For simplicity, we're returning all sweets for now.
  
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    // If there's nothing in Firestore, populate with mock data
    for (const sweet of mockSweets) {
        await setDoc(doc(db, 'sweets', sweet.id), sweet);
    }
    return mockSweets;
  }

  const sweets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sweet));

  let filteredSweets = sweets;

  if (filters.query) {
    filteredSweets = filteredSweets.filter(sweet =>
      sweet.name.toLowerCase().includes(filters.query!.toLowerCase())
    );
  }

  if (filters.category && filters.category !== 'all') {
    filteredSweets = filteredSweets.filter(sweet => sweet.category.toLowerCase() === filters.category!.toLowerCase());
  }

  return filteredSweets;
}

export async function getSweetById(id: string): Promise<Sweet | undefined> {
  const db = getDb();
  const sweetDoc = await getDoc(doc(db, 'sweets', id));
  return sweetDoc.exists() ? { id: sweetDoc.id, ...sweetDoc.data() } as Sweet : undefined;
}


export async function addSweet(sweetData: Omit<Sweet, 'id' | 'imageUrl' | 'imageHint'>): Promise<Sweet> {
    const db = getDb();
    const newDocRef = doc(collection(db, 'sweets'));
    const newSweet: Sweet = {
        ...sweetData,
        id: newDocRef.id,
        imageUrl: `https://picsum.photos/seed/${newDocRef.id}/400/300`,
        imageHint: sweetData.name.toLowerCase().split(' ').slice(0,2).join(' '),
    };
    await setDoc(newDocRef, newSweet);
    return newSweet;
}

export async function updateSweet(id: string, updates: Partial<Omit<Sweet, 'id'>>): Promise<Sweet | null> {
    const db = getDb();
    const sweetRef = doc(db, 'sweets', id);
    await updateDoc(sweetRef, updates);
    const updatedDoc = await getDoc(sweetRef);
    return updatedDoc.exists() ? { ...updatedDoc.data(), id: updatedDoc.id } as Sweet : null;
}

export async function deleteSweet(id: string): Promise<{ success: boolean }> {
    const db = getDb();
    await deleteDoc(doc(db, 'sweets', id));
    return { success: true };
}

export async function restockSweet(id: string, amount: number): Promise<Sweet | null> {
    const db = getDb();
    const sweetRef = doc(db, 'sweets', id);
    await updateDoc(sweetRef, {
        quantity: increment(amount)
    });
    const updatedDoc = await getDoc(sweetRef);
    return updatedDoc.exists() ? { ...updatedDoc.data(), id: updatedDoc.id } as Sweet : null;
}

export async function getCart(): Promise<CartItem[]> {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) return [];

  const db = getDb();
  const cartCol = collection(db, 'users', user.uid, 'cart');
  const cartSnapshot = await getDocs(cartCol);
  
  if (cartSnapshot.empty) {
    return [];
  }

  const cartItems: CartItem[] = await Promise.all(cartSnapshot.docs.map(async (doc) => {
    const cartItemData = doc.data() as Omit<CartItem, 'sweet'>;
    const sweet = await getSweetById(cartItemData.sweetId);
    return { ...cartItemData, sweet: sweet! };
  }));

  return cartItems.filter(item => item.sweet);
}

export async function addToCart(sweetId: string): Promise<{ success: boolean; message: string }> {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) {
    return { success: false, message: 'You must be logged in to add items to the cart.' };
  }

  const db = getDb();
  
  try {
    const result = await runTransaction(db, async (transaction) => {
      const sweetRef = doc(db, 'sweets', sweetId);
      const cartRef = doc(db, 'users', user.uid, 'cart', sweetId);

      const sweetDoc = await transaction.get(sweetRef);
      if (!sweetDoc.exists() || sweetDoc.data().quantity === 0) {
        throw new Error('This sweet is sold out.');
      }
      
      const cartDoc = await transaction.get(cartRef);
      if (cartDoc.exists()) {
        transaction.update(cartRef, { quantity: increment(1) });
      } else {
        transaction.set(cartRef, { sweetId: sweetId, quantity: 1 });
      }
      
      return { sweetName: sweetDoc.data().name };
    });

    return { success: true, message: `Added ${result.sweetName} to cart.` };

  } catch (error: any) {
    console.error("Add to cart transaction failed: ", error);
    return { success: false, message: error.message || 'Could not add item to cart.' };
  }
}

export async function removeFromCart(sweetId: string): Promise<{ success: boolean; message: string }> {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) {
        return { success: false, message: 'You must be logged in.' };
    }

    const db = getDb();
    const cartRef = doc(db, 'users', user.uid, 'cart', sweetId);

    try {
        await deleteDoc(cartRef);
        return { success: true, message: 'Item removed from cart.' };
    } catch (error) {
        console.error("Remove from cart failed: ", error);
        return { success: false, message: 'Could not remove item from cart.' };
    }
}
