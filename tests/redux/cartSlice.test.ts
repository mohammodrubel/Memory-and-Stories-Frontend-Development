import { describe, it, expect } from "vitest";
import cartReducer, {
  addItem,
  updateQty,
  setQty,
  removeItem,
  clearCart,
} from "@/app/redux/fetchers/cart/cartSlice";

const seed = (items: any[] = []) => ({ items });

describe("cartSlice", () => {
  it("addItem inserts a new item with default quantity 1", () => {
    const next = cartReducer(seed(), addItem({ id: "p1", name: "A", price: 10, image: "" }));
    expect(next.items).toHaveLength(1);
    expect(next.items[0].quantity).toBe(1);
  });

  it("addItem increments quantity if the item already exists", () => {
    const state = seed([{ id: "p1", name: "A", price: 10, image: "", quantity: 2 }]);
    const next = cartReducer(state, addItem({ id: "p1", name: "A", price: 10, image: "", quantity: 3 }));
    expect(next.items).toHaveLength(1);
    expect(next.items[0].quantity).toBe(5);
  });

  it("updateQty applies a delta and clamps at 1", () => {
    const state = seed([{ id: "p1", name: "A", price: 10, image: "", quantity: 2 }]);
    expect(cartReducer(state, updateQty({ id: "p1", delta: 1 })).items[0].quantity).toBe(3);
    expect(cartReducer(state, updateQty({ id: "p1", delta: -5 })).items[0].quantity).toBe(1);
  });

  it("setQty replaces quantity (clamped at 1)", () => {
    const state = seed([{ id: "p1", name: "A", price: 10, image: "", quantity: 2 }]);
    expect(cartReducer(state, setQty({ id: "p1", quantity: 7 })).items[0].quantity).toBe(7);
    expect(cartReducer(state, setQty({ id: "p1", quantity: 0 })).items[0].quantity).toBe(1);
  });

  it("removeItem drops the item", () => {
    const state = seed([
      { id: "p1", name: "A", price: 10, image: "", quantity: 1 },
      { id: "p2", name: "B", price: 20, image: "", quantity: 2 },
    ]);
    const next = cartReducer(state, removeItem("p1"));
    expect(next.items).toHaveLength(1);
    expect(next.items[0].id).toBe("p2");
  });

  it("clearCart empties the cart", () => {
    const state = seed([{ id: "p1", name: "A", price: 10, image: "", quantity: 1 }]);
    expect(cartReducer(state, clearCart()).items).toEqual([]);
  });
});
