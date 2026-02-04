// Material images mapping
// Maps material IDs to their corresponding image imports

import aluminumImg from '@/assets/materials/aluminum.jpg';
import steelImg from '@/assets/materials/steel.jpg';
import copperImg from '@/assets/materials/copper.jpg';
import brassImg from '@/assets/materials/brass.jpg';
import titaniumImg from '@/assets/materials/titanium.jpg';
import magnesiumImg from '@/assets/materials/magnesium.jpg';
import zincImg from '@/assets/materials/zinc.jpg';

import plasticWhiteImg from '@/assets/materials/plastic-white.jpg';
import plasticBlackImg from '@/assets/materials/plastic-black.jpg';
import plasticClearImg from '@/assets/materials/plastic-clear.jpg';
import plasticRecycledImg from '@/assets/materials/plastic-recycled.jpg';
import siliconeImg from '@/assets/materials/silicone.jpg';
import nylonImg from '@/assets/materials/nylon.jpg';
import acrylicImg from '@/assets/materials/acrylic.jpg';

import bambooImg from '@/assets/materials/bamboo.jpg';
import corkImg from '@/assets/materials/cork.jpg';
import hardwoodImg from '@/assets/materials/hardwood.jpg';
import hempImg from '@/assets/materials/hemp.jpg';
import plywoodImg from '@/assets/materials/plywood.jpg';
import cardboardImg from '@/assets/materials/cardboard.jpg';
import plaImg from '@/assets/materials/pla.jpg';
import rubberImg from '@/assets/materials/rubber.jpg';

import glassImg from '@/assets/materials/glass.jpg';
import ceramicImg from '@/assets/materials/ceramic.jpg';
import carbonFiberImg from '@/assets/materials/carbon-fiber.jpg';
import concreteImg from '@/assets/materials/concrete.jpg';

import pcbImg from '@/assets/materials/pcb.jpg';
import batteryImg from '@/assets/materials/battery.jpg';
import lcdImg from '@/assets/materials/lcd.jpg';
import goldImg from '@/assets/materials/gold.jpg';

// Mapping from material ID to image
export const materialImages: Record<string, string> = {
  // Metals
  'aluminum-primary': aluminumImg,
  'aluminum-recycled': aluminumImg,
  'steel-stainless-304': steelImg,
  'steel-mild': steelImg,
  'copper-primary': copperImg,
  'copper-recycled': copperImg,
  'brass': brassImg,
  'magnesium': magnesiumImg,
  'titanium': titaniumImg,
  'zinc-diecast': zincImg,
  
  // Plastics & Polymers
  'abs': plasticBlackImg,
  'polycarbonate': plasticClearImg,
  'polypropylene': plasticWhiteImg,
  'hdpe': plasticWhiteImg,
  'ldpe': plasticWhiteImg,
  'pet-virgin': plasticClearImg,
  'rpet': plasticRecycledImg,
  'pvc-rigid': plasticWhiteImg,
  'nylon-6': nylonImg,
  'nylon-66': nylonImg,
  'hips': plasticWhiteImg,
  'tpu': siliconeImg,
  'pom': plasticWhiteImg,
  'silicone': siliconeImg,
  'pmma': acrylicImg,
  
  // Bio-Based & Natural
  'bamboo': bambooImg,
  'cork': corkImg,
  'hemp-fiber': hempImg,
  'hardwood': hardwoodImg,
  'softwood': bambooImg,
  'pla': plaImg,
  'natural-rubber': rubberImg,
  'plywood': plywoodImg,
  'mdf': plywoodImg,
  'cardboard-recycled': cardboardImg,
  
  // Ceramics & Glass
  'glass-soda-lime': glassImg,
  'glass-borosilicate': glassImg,
  'ceramic-porcelain': ceramicImg,
  'concrete': concreteImg,
  'carbon-fiber': carbonFiberImg,
  
  // Electronics
  'pcb-fr4': pcbImg,
  'lcd-panel': lcdImg,
  'li-ion-battery': batteryImg,
  'gold-plating': goldImg,
  'silver-plating': goldImg,
  'neodymium-magnet': steelImg,
  'epoxy-resin': plasticClearImg,
  'solder': steelImg,
  'silicon-wafer': glassImg,
  'ferrite-core': steelImg,
  
  // Coatings & Paints
  'waterborne-acrylic': acrylicImg,
  'waterborne-latex': acrylicImg,
  'solventborne-alkyd': acrylicImg,
  'epoxy-coating': plasticClearImg,
  'waterborne-epoxy': plasticClearImg,
  'powder-coating': plasticWhiteImg,
  'polyurethane-coating': plasticClearImg,
  'zero-voc-interior': acrylicImg,
  'architectural-primer': plasticWhiteImg,
};

export const getMaterialImage = (materialId: string): string | undefined => {
  return materialImages[materialId];
};
