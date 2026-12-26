import { DomesticOrderItem, WeightOption, CustomGiftLabel } from '../types/domestic';

const GUEST_CART_KEY = 'cardanova_shop_cart';
const USER_CART_PREFIX = 'cardanova_shop_cart_user_';

let activeCartUserId: string | null = null;

function getCartStorageKey(): string {
  return activeCartUserId ? `${USER_CART_PREFIX}${activeCartUserId}` : GUEST_CART_KEY;
}

/**
 * Switches the active cart namespace whenever the user signs in, signs out,
 * or switches accounts, and notifies all listeners immediately.
 */
export function setActiveCartUser(userId: string | null): DomesticOrderItem[] {
  const nextId = userId || null;
  if (activeCartUserId === nextId) return getCartItems();
  activeCartUserId = nextId;
  const items = getCartItems();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('cardanova_cart_updated', { detail: items }));
  }
  return items;
}

function areLabelsEqual(a?: CustomGiftLabel, b?: CustomGiftLabel): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.occasion === b.occasion && a.recipientName === b.recipientName && a.customMessage === b.customMessage;
}

export function getCartItems(): DomesticOrderItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getCartStorageKey());
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCartItems(items: DomesticOrderItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getCartStorageKey(), JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('cardanova_cart_updated', { detail: items }));
  } catch (e) {
    console.warn('Failed to save cart:', e);
  }
}

export function addToCart(item: DomesticOrderItem): DomesticOrderItem[] {
  const current = getCartItems();
  const existingIdx = current.findIndex(
    (i) => i.productId === item.productId && i.weight === item.weight && areLabelsEqual(i.customLabel, item.customLabel)
  );
  let updated: DomesticOrderItem[];
  if (existingIdx > -1) {
    updated = [...current];
    const newQty = updated[existingIdx].quantity + item.quantity;
    updated[existingIdx] = {
      ...updated[existingIdx],
      quantity: newQty,
      totalPriceInr: updated[existingIdx].unitPriceInr * newQty,
    };
  } else {
    updated = [...current, item];
  }
  saveCartItems(updated);
  return updated;
}

export function updateCartQuantity(
  productId: string,
  weight: WeightOption,
  delta: number,
  customLabel?: CustomGiftLabel
): DomesticOrderItem[] {
  const current = getCartItems();
  const updated = current
    .map((item) => {
      if (item.productId === productId && item.weight === weight && areLabelsEqual(item.customLabel, customLabel)) {
        const nextQty = item.quantity + delta;
        if (nextQty <= 0) return null;
        return {
          ...item,
          quantity: nextQty,
          totalPriceInr: item.unitPriceInr * nextQty,
        };
      }
      return item;
    })
    .filter(Boolean) as DomesticOrderItem[];
  saveCartItems(updated);
  return updated;
}

export function removeFromCart(
  productId: string,
  weight: WeightOption,
  customLabel?: CustomGiftLabel
): DomesticOrderItem[] {
  const current = getCartItems();
  const updated = current.filter(
    (item) => !(item.productId === productId && item.weight === weight && areLabelsEqual(item.customLabel, customLabel))
  );
  saveCartItems(updated);
  return updated;
}

export function clearCart() {
  saveCartItems([]);
}
