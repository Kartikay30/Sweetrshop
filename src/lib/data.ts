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
  writeBatch,
} from 'firebase/firestore';
import { Sweet, CartItem } from './definitions';
import { initializeFirebase } from '@/firebase';
import { PlaceHolderImages } from './placeholder-images';

// This is a mock database. In a real app, you would fetch from Firestore.
// The Firestore logic is not fully implemented here for brevity.
const mockSweets: Sweet[] = PlaceHolderImages.map((p, i) => ({
  id: p.id,
  name: p.description,
  category: ['Chocolate', 'Candy', 'Pastry', 'Cake', 'Cookie'][i % 5],
  price: parseFloat(((i + 1) * 2.5).toFixed(2)),
  quantity: (i + 1) * 5,
  imageUrl: p.imageUrl,
  imageHint: p.imageHint,
}));

function getDb() {
  return initializeFirebase().firestore;
}

async function seedDatabase() {
    const db = getDb();
    const batch = writeBatch(db);
    mockSweets.forEach((sweet) => {
        const docRef = doc(db, 'sweets', sweet.id);
        batch.set(docRef, sweet);
    });
    await batch.commit();
    console.log('SweetSpot database seeded!');
}

export async function getSweets(filters: { query?: string, category?: string } = {}): Promise<Sweet[]> {
  const db = getDb();
  const sweetsCol = collection(db, 'sweets');
  
  const snapshot = await getDocs(query(sweetsCol));
  
  if (snapshot.empty) {
    // If there's nothing in Firestore, seed it with mock data.
    // In a real production app, this might be handled by a separate seeding script
    // or an admin-only function. For this starter, we'll seed it here for convenience.
    console.log('No sweets found, seeding database...');
    await seedDatabase();
    // After seeding, fetch again
    const newSnapshot = await getDocs(query(sweetsCol));
    const sweets = newSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sweet));
    return filterSweets(sweets, filters);
  }

  const sweets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sweet));
  return filterSweets(sweets, filters);
}

function filterSweets(sweets: Sweet[], filters: { query?: string, category?: string }): Sweet[] {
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
  return sweetDoc.exists() ? { id: sweetDoc.id, ...doc.data() } as Sweet : undefined;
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
