export type Sweet = {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  imageUrl: string;
  imageHint: string;
};

export type CartItem = {
  sweetId: string;
  quantity: number;
  sweet: Sweet;
};
