/**
 * Combo data normalization utilities
 * Ensures consistent field access across all components
 */

export const getServes = (combo) =>
  combo?.serve_persons ??
  combo?.serves ??
  combo?.serve_count ??
  combo?.serving_for ??
  null;

export const getPrice = (combo) =>
  combo?.selling_price ??
  combo?.price ??
  combo?.cost ??
  0;

export const getName = (combo) =>
  combo?.name ??
  combo?.title ??
  combo?.product_name ??
  "Tamil Breakfast Combo";

export const getImage = (combo) =>
  combo?.image_url ??
  combo?.primary_image ??
  combo?.image ??
  combo?.photo ??
  null;