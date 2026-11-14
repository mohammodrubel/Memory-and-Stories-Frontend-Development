import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<Omit<CartItem, "quantity"> & { quantity?: number }>) => {
      const existing = state.items.find((i) => i.id === action.payload.id);
      const qty = action.payload.quantity ?? 1;
      if (existing) existing.quantity += qty;
      else state.items.push({ ...action.payload, quantity: qty });
    },
    updateQty: (state, action: PayloadAction<{ id: string; delta: number }>) => {
      const it = state.items.find((i) => i.id === action.payload.id);
      if (it) it.quantity = Math.max(1, it.quantity + action.payload.delta);
    },
    setQty: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const it = state.items.find((i) => i.id === action.payload.id);
      if (it) it.quantity = Math.max(1, action.payload.quantity);
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addItem, updateQty, setQty, removeItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
