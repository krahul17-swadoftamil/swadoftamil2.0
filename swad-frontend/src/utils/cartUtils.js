/**
 * Cart Utilities — Ensure consistent cart operations across frontend
 */

/**
 * Normalize item for cart storage
 * Ensures all cart items have consistent structure
 */
export function normalizeCartItem(item, type) {
  const rawQty =
    item?.qty ??
    item?.quantity ??
    item?.count ??
    1;

  const quantity = Number(rawQty) || 1;

  const unitPrice =
    item?.unit_price ??
    item?.selling_price ??
    item?.price ??
    null;

  const derivedPrice =
    unitPrice != null
      ? Number(unitPrice)
      : item?.total_price && quantity
        ? Number(item.total_price) / quantity
        : 0;

  return {
    id:
      item?.id ??
      item?.pk ??
      item?.ID ??
      item?.itemId ??
      item?.item_id ??
      item?.product_id,
    type,
    name: item.name || "",
    price: Number.isFinite(derivedPrice) ? derivedPrice : 0,
    image:
      item.image_url ||
      item.image ||
      item.primary_image ||
      item.animated_image ||
      item.main_image ||
      "",
    qty: quantity,
  };
}

/**
 * Validate cart item before adding
 */
export function validateCartItem(item, type) {
  const errors = [];

  // Try multiple ID field names
  const id = item?.id || item?.pk || item?.ID;
  
  if (!id) {
    console.error("validateCartItem: No ID found. Item keys:", item ? Object.keys(item) : "null");
    errors.push(`Item missing ID field (checked: id, pk, ID). Available keys: ${item ? Object.keys(item).join(", ") : "none"}`);
  }

  if (!item?.name) {
    errors.push("Item missing name");
  }

  const price = Number(item?.price || item?.selling_price || 0);
  if (!price || price <= 0) {
    errors.push(`Invalid price: ${price}. Check 'price' or 'selling_price' field`);
  }

  if (!["item", "combo", "snack"].includes(type)) {
    errors.push(`Invalid type: ${type}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create cart payload for API
 */
export function createCartPayload(item, type) {
  console.log(`[createCartPayload-${type}] Starting...`);
  console.log(`[createCartPayload-${type}] Item received:`, item);
  
  if (!item) {
    console.error(`[createCartPayload-${type}] ❌ Item is null/undefined`);
    throw new Error("Item is required");
  }

  // Try to find ID from multiple possible field names
  let id = null;
  const possibleIdFields = ["id", "pk", "ID", "itemId", "item_id", "product_id"];
  for (const field of possibleIdFields) {
    if (item[field] !== undefined && item[field] !== null) {
      id = item[field];
      console.log(`[createCartPayload-${type}] Found ID in field '${field}': ${id}`);
      break;
    }
  }
  
  if (!id) {
    console.error(`[createCartPayload-${type}] ❌ No ID found in item:`, item);
    console.error(`[createCartPayload-${type}] Checked fields: ${possibleIdFields.join(', ')}`);
    console.error(`[createCartPayload-${type}] Available item keys: ${Object.keys(item).join(', ')}`);
    throw new Error(`No ID found in ${type} item. Available keys: ${Object.keys(item).join(', ')}`);
  }

  const price = Number(item.price || item.selling_price || 0);
  
  console.log(`[createCartPayload-${type}] Price:`, price);
  
  if (price <= 0) {
    console.error(`[createCartPayload-${type}] ❌ Invalid price:`, price);
    throw new Error(`Invalid price ${price} for ${type}`);
  }

  const payload = {
    type,
    id,
    name: item.name || "",
    price: price,
    image: item.image_url || item.image || item.primary_image || item.animated_image || "",
  };
  
  console.log(`[createCartPayload-${type}] ✅ Payload created:`, payload);
  return payload;
}

/**
 * Find item in cart bucket
 */
export function findItemInBucket(bucket, itemId) {
  const id = String(itemId);
  return bucket.findIndex((item) => String(item.id) === id);
}

/**
 * Ensure cart has correct structure AND normalize all items to have 'id' field
 */
export function ensureCartStructure(cart) {
  const normalizeItems = (items, type) => {
    if (!Array.isArray(items)) return [];
    return items.map((item) => normalizeCartItem(item, type));
  };

  const normalized = {
    items: normalizeItems(cart?.items, "item"),
    combos: normalizeItems(cart?.combos, "combo"),
    snacks: normalizeItems(cart?.snacks, "snack"),
    total: Number(cart?.total) || 0,
    itemCount: Number(cart?.itemCount) || 0,
  };

  const computed = calculateCartTotals(normalized);

  return {
    ...normalized,
    total: computed.total,
    itemCount: computed.itemCount,
  };
}

/**
 * Calculate cart totals
 */
export function calculateCartTotals(cart) {
  const itemCount = [
    ...(cart.items || []),
    ...(cart.combos || []),
    ...(cart.snacks || []),
  ].reduce((sum, item) => sum + (Number(item.qty) || 1), 0);

  const total = [
    ...(cart.items || []),
    ...(cart.combos || []),
    ...(cart.snacks || []),
  ].reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);

  return {
    itemCount,
    total: Math.round(total * 100) / 100, // Round to 2 decimal places
  };
}

/**
 * Get item type from item object (if not explicitly provided)
 * Useful for detecting combo vs snack vs item
 */
export function inferItemType(item) {
  // Combos have items array
  if (Array.isArray(item.items)) {
    return "combo";
  }
  // Snacks might have specific fields
  if (item.category === "snack") {
    return "snack";
  }
  // Default to item
  return "item";
}
