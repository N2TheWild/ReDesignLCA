/**
 * Coating Images Mapping
 * Maps coating IDs to representative product images
 */

// Powder Coatings
import powderCoatingStandard from '@/assets/coatings/powder-coating-standard.jpg';
import powderCoatingTextured from '@/assets/coatings/powder-coating-textured.jpg';

// Liquid Coatings
import waterborneAcrylicCoating from '@/assets/coatings/waterborne-acrylic-coating.jpg';
import waterbornePolyurethane from '@/assets/coatings/waterborne-polyurethane.jpg';
import latexPaint from '@/assets/coatings/latex-paint.jpg';
import solventborneAlkyd from '@/assets/coatings/solventborne-alkyd.jpg';
import epoxy2k from '@/assets/coatings/epoxy-2k.jpg';
import polyurethane2k from '@/assets/coatings/polyurethane-2k.jpg';

// Electrochemical Coatings
import anodizingClear from '@/assets/coatings/anodizing-clear.jpg';
import anodizingDyed from '@/assets/coatings/anodizing-dyed.jpg';
import electroplatingChrome from '@/assets/coatings/electroplating-chrome.jpg';
import electroplatingNickel from '@/assets/coatings/electroplating-nickel.jpg';
import electroplatingZinc from '@/assets/coatings/electroplating-zinc.jpg';

// Specialty Coatings
import eCoat from '@/assets/coatings/e-coat.jpg';
import pvdCoating from '@/assets/coatings/pvd-coating.jpg';
import ceramicCoating from '@/assets/coatings/ceramic-coating.jpg';

export const coatingImages: Record<string, string> = {
  // Powder Coatings
  'powder-coating-standard': powderCoatingStandard,
  'powder-coating-textured': powderCoatingTextured,

  // Liquid Coatings
  'waterborne-acrylic-coating': waterborneAcrylicCoating,
  'waterborne-polyurethane': waterbornePolyurethane,
  'latex-paint': latexPaint,
  'solventborne-alkyd': solventborneAlkyd,
  'epoxy-2k': epoxy2k,
  'polyurethane-2k': polyurethane2k,

  // Electrochemical Coatings
  'anodizing-clear': anodizingClear,
  'anodizing-dyed': anodizingDyed,
  'electroplating-chrome': electroplatingChrome,
  'electroplating-nickel': electroplatingNickel,
  'electroplating-zinc': electroplatingZinc,

  // Specialty Coatings
  'e-coat': eCoat,
  'pvd-coating': pvdCoating,
  'ceramic-coating': ceramicCoating,
};

export const getCoatingImage = (coatingId: string): string | undefined => {
  return coatingImages[coatingId];
};
