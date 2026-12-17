/** Language-independent presentation data for the four styles and the reference list. */
import type { Dim } from '../core/types';

export const DIM_COLORS: Record<Dim, string> = {
  D: '#E5484D',
  I: '#F5A524',
  S: '#1FA971',
  C: '#3B7BF6',
};

/** Slightly darker variants for text on light backgrounds (WCAG AA on white). */
export const DIM_COLORS_DARK: Record<Dim, string> = {
  D: '#C2262C',
  I: '#A86400',
  S: '#127A50',
  C: '#1F5FD6',
};

export const DIM_EMOJI: Record<Dim, string> = {
  D: '🦁',
  I: '🐬',
  S: '🐘',
  C: '🦉',
};

/** Sources cited in the method section and the PDF (kept in original language). */
export const REFERENCES: readonly string[] = [
  'Marston, W. M. (1928). Emotions of Normal People. London: Kegan Paul, Trench, Trubner & Co.',
  'John Wiley & Sons (n. d.). Everything DiSC® Assessment Research Report. discprofile.com',
  'Dekker, B. & van Thiel, E. (2021). DISC vs. Big Five – Concurrent validation study (N > 9,000). 123test.com',
  'Jones, C. S. & Hartley, N. T. (2013). Comparing correlations between four-quadrant and five-factor personality assessments. American Journal of Business Education, 6(4).',
  'Goldberg, L. R. et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. Journal of Research in Personality, 40, 84–96.',
  'Forer, B. R. (1949). The fallacy of personal validation. Journal of Abnormal and Social Psychology, 44, 118–123.',
  'DIN 33430:2016-07. Anforderungen an berufsbezogene Eignungsdiagnostik.',
];
