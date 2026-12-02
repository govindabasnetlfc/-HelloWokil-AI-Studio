// One illustrative café menu, used in every scene so the numbers always stay the same.
export type MenuItem = { name: string; price: string; value: number };
export const MENU_NE: MenuItem[] = [
  { name: "Black tea", price: "रु. १२०", value: 120 },
  { name: "Milk tea", price: "रु. १५०", value: 150 },
  { name: "Coffee", price: "रु. २००", value: 200 },
];
export const MENU_EN: MenuItem[] = [
  { name: "Black tea", price: "Rs. 120", value: 120 },
  { name: "Milk tea", price: "Rs. 150", value: 150 },
  { name: "Coffee", price: "Rs. 200", value: 200 },
];
export const CHEAPEST = 0;

// Menu photo geometry, in the photo's own 600 x 520 units.
export const PHOTO = { w: 600, h: 520 };
export const ROW_Y = [252, 330, 408];
export const NAME_X = 70; // left edge of the item names
export const NAME_W = [190, 168, 140];
export const PRICE_RIGHT = 530;
export const PRICE_W = 140;
export const MENU_FONT = 36;
