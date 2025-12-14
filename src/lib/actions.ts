'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  addSweet as add,
  updateSweet as update,
  deleteSweet as remove,
  restockSweet as restock,
  addToCart as addCart,
  removeFromCart as removeCart,
} from './data';

export async function handleAddToCart(sweetId: string) {
  if (!sweetId) {
    return { success: false, message: 'Sweet ID is missing.' };
  }
  try {
    const result = await addCart(sweetId);
    if (result.success) {
      revalidatePath('/'); // Revalidates the cart implicitly by re-triggering queries
    }
    return result;
  } catch (error) {
    return { success: false, message: 'An unexpected error occurred.' };
  }
}

export async function removeFromCart(sweetId: string) {
    if (!sweetId) {
        return { success: false, message: 'Sweet ID is missing.' };
    }
    try {
        const result = await removeCart(sweetId);
        if (result.success) {
            revalidatePath('/');
        }
        return result;
    } catch (error) {
        return { success: false, message: 'An unexpected error occurred.' };
    }
}

const SweetSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters."),
    category: z.string().min(3, "Category must be at least 3 characters."),
    price: z.coerce.number().positive("Price must be a positive number."),
    quantity: z.coerce.number().int().nonnegative("Quantity must be a whole number."),
});

export async function handleAddSweet(prevState: any, formData: FormData) {
    const validatedFields = SweetSchema.safeParse({
        name: formData.get('name'),
        category: formData.get('category'),
        price: formData.get('price'),
        quantity: formData.get('quantity'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Failed to add sweet.',
        };
    }

    try {
        await add(validatedFields.data);
        revalidatePath('/admin');
        revalidatePath('/');
        return { message: 'Successfully added sweet.', errors: {} };
    } catch (error) {
        return { message: 'Database Error: Failed to add sweet.', errors: {} };
    }
}

export async function handleUpdateSweet(id: string, prevState: any, formData: FormData) {
    const validatedFields = SweetSchema.safeParse({
        name: formData.get('name'),
        category: formData.get('category'),
        price: formData.get('price'),
        quantity: formData.get('quantity'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Failed to update sweet.',
        };
    }

    try {
        await update(id, validatedFields.data);
        revalidatePath('/admin');
        revalidatePath('/');
        return { message: 'Successfully updated sweet.', errors: {} };
    } catch (error) {
        return { message: 'Database Error: Failed to update sweet.', errors: {} };
    }
}


export async function handleDeleteSweet(id: string) {
  try {
    await remove(id);
    revalidatePath('/admin');
    revalidatePath('/');
  } catch (error) {
    return { message: 'Database Error: Failed to delete sweet.' };
  }
}

const RestockSchema = z.object({
  quantity: z.coerce.number().int().positive("Restock amount must be a positive integer."),
});

export async function handleRestockSweet(id: string, formData: FormData) {
  const validatedFields = RestockSchema.safeParse({
    quantity: formData.get('quantity'),
  });

  if(!validatedFields.success) {
    // In a real app, you'd return an error state to the form
    console.error(validatedFields.error.flatten().fieldErrors);
    return;
  }

  try {
    await restock(id, validatedFields.data.quantity);
    revalidatePath('/admin');
    revalidatePath('/');
  } catch (error) {
    console.error('Database Error: Failed to restock sweet.');
  }
}
