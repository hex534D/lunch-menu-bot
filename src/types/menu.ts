export interface PopUpItem {
  name: string;
  price?: string;
  isVeg: boolean;
  toppings?: string[];
  sides?: string[];
  sauces?: string[];
  description?: string;
}

export interface DailyMenu {
  date: string;
  dayOfWeek: string;
  popUps: PopUpItem[];
  rawText?: string;
}
