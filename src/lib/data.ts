import { Sweet, CartItem } from './definitions';
import { PlaceHolderImages } from './placeholder-images';

let sweets: Sweet[] = [
  {
    id: '1',
    name: 'Chocolate Truffles',
    category: 'Chocolate',
    price: 12.99,
    quantity: 25,
    imageUrl: PlaceHolderImages[0].imageUrl,
    imageHint: PlaceHolderImages[0].imageHint,
  },
  {
    id: '2',
    name: 'Gummy Bears',
    category: 'Candy',
    price: 5.99,
    quantity: 50,
    imageUrl: PlaceHolderImages[1].imageUrl,
    imageHint: PlaceHolderImages[1].imageHint,
  },
  {
    id: '3',
    name: 'French Macarons',
    category: 'Pastry',
    price: 15.0,
    quantity: 15,
    imageUrl: PlaceHolderImages[2].imageUrl,
    imageHint: PlaceHolderImages[2].imageHint,
  },
  {
    id: '4',
    name: 'Vanilla Cupcake',
    category: 'Cake',
    price: 3.5,
    quantity: 30,
    imageUrl: PlaceHolderImages[3].imageUrl,
    imageHint: PlaceHolderImages[3].imageHint,
  },
  {
    id: '5',
    name: 'Rainbow Lollipop',
    category: 'Candy',
    price: 2.0,
    quantity: 100,
    imageUrl: PlaceHolderImages[4].imageUrl,
    imageHint: PlaceHolderImages[4].imageHint,
  },
  {
    id: '6',
    name: 'NY Cheesecake',
    category: 'Cake',
    price: 6.5,
    quantity: 10,
    imageUrl: PlaceHolderImages[5].imageUrl,
    imageHint: PlaceHolderImages[5].imageHint,
  },
  {
    id: '7',
    name: 'Butter Croissant',
    category: 'Pastry',
    price: 4.0,
    quantity: 0,
    imageUrl: PlaceHolderImages[6].imageUrl,
    imageHint: PlaceHolderImages[6].imageHint,
  },
  {
    id: '8',
    name: 'Glazed Donut',
    category: 'Pastry',
    price: 2.5,
    quantity: 40,
    imageUrl: PlaceHolderImages[7].imageUrl,
    imageHint: PlaceHolderImages[7].imageHint,
  },
  {
    id: '9',
    name: 'Red Velvet Slice',
    category: 'Cake',
    price: 7.0,
    quantity: 12,
    imageUrl: PlaceHolderImages[8].imageUrl,
    imageHint: PlaceHolderImages[8].imageHint,
  },
  {
    id: '10',
    name: 'Assorted Cookies',
    category: 'Cookie',
    price: 8.99,
    quantity: 35,
    imageUrl: PlaceHolderImages[9].imageUrl,
    imageHint: PlaceHolderImages[9].imageHint,
  },
];

let cart: CartItem[] = [];

// NOTE: This is a mock database. Changes will not persist across server restarts.
// In a real application, you would use a database like MongoDB or PostgreSQL.

export async function getSweets(filters: { query?: string, category?: string } = {}): Promise<Sweet[]> {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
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
  return sweets.find(s => s.id === id);
}

export async function purchaseSweet(id: string): Promise<{ success: boolean; message: string }> {
  const sweet = await getSweetById(id);
  if (!sweet) {
    return { success: false, message: 'Sweet not found.' };
  }
  if (sweet.quantity === 0) {
    return { success: false, message: 'This sweet is sold out.' };
  }
  sweet.quantity -= 1;
  return { success: true, message: `Purchased ${sweet.name}!` };
}

export async function addSweet(sweetData: Omit<Sweet, 'id' | 'imageUrl' | 'imageHint'>): Promise<Sweet> {
    const newImage = PlaceHolderImages[Math.floor(Math.random() * PlaceHolderImages.length)];
    const newSweet: Sweet = {
        ...sweetData,
        id: (sweets.length + 1).toString(),
        imageUrl: newImage.imageUrl,
        imageHint: newImage.imageHint,
    };
    sweets.push(newSweet);
    return newSweet;
}

export async function updateSweet(id: string, updates: Partial<Omit<Sweet, 'id'>>): Promise<Sweet | null> {
    const sweetIndex = sweets.findIndex(s => s.id === id);
    if (sweetIndex === -1) {
        return null;
    }
    sweets[sweetIndex] = { ...sweets[sweetIndex], ...updates };
    return sweets[sweetIndex];
}

export async function deleteSweet(id: string): Promise<{ success: boolean }> {
    const initialLength = sweets.length;
    sweets = sweets.filter(s => s.id !== id);
    return { success: sweets.length < initialLength };
}

export async function restockSweet(id: string, amount: number): Promise<Sweet | null> {
    const sweet = await getSweetById(id);
    if (!sweet) {
        return null;
    }
    sweet.quantity += amount;
    return sweet;
}

export async function getCart(): Promise<CartItem[]> {
  await new Promise(resolve => setTimeout(resolve, 100));
  return cart;
}

export async function addToCart(sweetId: string): Promise<{ success: boolean; message: string }> {
  const sweet = await getSweetById(sweetId);
  if (!sweet) {
    return { success: false, message: 'Sweet not found.' };
  }
  if (sweet.quantity === 0) {
    return { success: false, message: `${sweet.name} is sold out.` };
  }

  const cartItem = cart.find(item => item.sweetId === sweetId);
  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ sweetId: sweetId, quantity: 1, sweet: sweet });
  }

  return { success: true, message: `Added ${sweet.name} to cart.` };
}
