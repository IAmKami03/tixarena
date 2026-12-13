// A fixed list rather than a backend model — this rarely changes and isn't
// worth a network round-trip. Used by the organizer onboarding city select;
// event creation can reuse this once that form exists.
export const NIGERIAN_CITIES = [
  'Lagos',
  'Abuja',
  'Port Harcourt',
  'Ibadan',
  'Kano',
  'Kaduna',
  'Enugu',
  'Benin City',
  'Calabar',
  'Owerri',
  'Uyo',
  'Warri',
  'Ilorin',
  'Abeokuta',
  'Jos',
  'Asaba',
] as const
