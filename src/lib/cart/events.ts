export const CART_ADD_EVENT = "ooze:cart-add";

export type CartAddDetail = {
  /** Where the item came from on screen, so it can fly to the bag */
  from: DOMRect | null;
  quantity: number;
  color: string;
};

export const announceCartAdd = (detail: CartAddDetail) => {
  window.dispatchEvent(new CustomEvent<CartAddDetail>(CART_ADD_EVENT, { detail }));
};
