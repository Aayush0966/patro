// The tithis Sambat used to carry by hand: one row per month, Poush 2082
// to Chaitra 2083, each character the tithi at sunrise (0 is new moon,
// f is full moon). This is the ground truth the local engine is checked
// against: every day below must come out identical from the calculation.
// Kept after the engine landed so the check stays repeatable.
export const KNOWN_TITHI = [
  'cde0112345678abcdef123456789ab',
  'cde0123456789abcdf1234567889a',
  'bcde012345679abcdef123456789aa',
  'bcde023456789abcdef123456789ab',
  'cde012345789abcdef1234456789abc',
  'd0123456789abcdef123456789abcde',
  '013456789abcdef1123456789bcde012',
  '3456789abcdef123456789abce01234',
  '56789abccdef12346789abcde012345',
  '6789abcdef12345678abcde01234567',
  '889abcdef12456789abcde01234567',
  '89abcdef12345689abcde01123456',
  '789abcdef23456789abcde01233456',
  '789bcdef123456789abcde0123456',
  '789abcde123456789abbcde0123456',
  '78abcdef123456789abcde01234567',
];
export const KNOWN_START_ISO = '2025-12-16'; // Poush 1, 2082
