export type AuthMethod = "phone" | "email" | "google";

export type OnboardingStep =
  | "splash"
  | "language"
  | "auth"
  | "phone"
  | "otp"
  | "email"
  | "birth"
  | "generating"
  | "chart";

export type BirthPlace = {
  label: string;
  latitude: number;
  longitude: number;
};

export type BirthDetails = {
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  place: BirthPlace;
};

export type PlaceSuggestion = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
};
