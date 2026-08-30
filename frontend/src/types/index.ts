export type UserRole = "donor" | "ngo" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  area: string;
  createdAt: string;
}

export type FoodType =
  | "Cooked Meals"
  | "Bakery"
  | "Fruits"
  | "Vegetables"
  | "Packaged Food"
  | "Beverages"
  | "Other";

export type FoodPreference = "Vegetarian" | "Non Vegetarian";

export type FoodStatus = "Available" | "Claimed" | "Picked Up" | "Distributed" | "Expired";

export interface FoodListing {
  id: string;
  title: string;
  foodType: FoodType;
  quantity: number;
  unit: string;
  area: string;
  pickupAddress: string;
  pickupBefore: string;
  description: string;
  foodPreference: FoodPreference;
  donorId: string;
  donorName?: string;
  status: FoodStatus;
  createdAt: string;
  updatedAt: string;
}

export type ClaimStatus = "Claimed" | "Picked Up" | "Distributed";

export interface Claim {
  id: string;
  foodId: string;
  ngoId: string;
  donorId: string;
  status: ClaimStatus;
  claimedAt: string;
  pickedUpAt?: string | null;
  distributedAt?: string | null;
  foodTitle?: string;
  ngoName?: string;
  donorName?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalDonors: number;
  totalNgos: number;
  totalListings: number;
  available: number;
  claimed: number;
  pickedUp: number;
  distributed: number;
  expired: number;
  totalClaims: number;
  totalQuantityDistributed: number;
}
