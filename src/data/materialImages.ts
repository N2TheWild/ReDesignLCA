// Material images mapping
// Maps material IDs to their corresponding image imports

import aluminumImg from '@/assets/materials/aluminum.jpg';
import steelImg from '@/assets/materials/steel.jpg';
import copperImg from '@/assets/materials/copper.jpg';
import brassImg from '@/assets/materials/brass.jpg';
import titaniumImg from '@/assets/materials/titanium.jpg';
import magnesiumImg from '@/assets/materials/magnesium.jpg';
import zincImg from '@/assets/materials/zinc.jpg';
import bronzeImg from '@/assets/materials/bronze.jpg';
import nickelImg from '@/assets/materials/nickel.jpg';
import silverImg from '@/assets/materials/silver.jpg';
import ironCastImg from '@/assets/materials/iron-cast.jpg';

import plasticWhiteImg from '@/assets/materials/plastic-white.jpg';
import plasticBlackImg from '@/assets/materials/plastic-black.jpg';
import plasticClearImg from '@/assets/materials/plastic-clear.jpg';
import plasticRecycledImg from '@/assets/materials/plastic-recycled.jpg';
import siliconeImg from '@/assets/materials/silicone.jpg';
import nylonImg from '@/assets/materials/nylon.jpg';
import acrylicImg from '@/assets/materials/acrylic.jpg';
import ptfeImg from '@/assets/materials/ptfe.jpg';
import epsFoamImg from '@/assets/materials/eps-foam.jpg';

import bambooImg from '@/assets/materials/bamboo.jpg';
import corkImg from '@/assets/materials/cork.jpg';
import hardwoodImg from '@/assets/materials/hardwood.jpg';
import hempImg from '@/assets/materials/hemp.jpg';
import plywoodImg from '@/assets/materials/plywood.jpg';
import cardboardImg from '@/assets/materials/cardboard.jpg';
import plaImg from '@/assets/materials/pla.jpg';
import rubberImg from '@/assets/materials/rubber.jpg';
import oakImg from '@/assets/materials/oak.jpg';
import walnutImg from '@/assets/materials/walnut.jpg';
import teakImg from '@/assets/materials/teak.jpg';
import rattanImg from '@/assets/materials/rattan.jpg';
import leatherImg from '@/assets/materials/leather.jpg';
import woolImg from '@/assets/materials/wool.jpg';
import silkImg from '@/assets/materials/silk.jpg';
import myceliumImg from '@/assets/materials/mycelium.jpg';
import coconutFiberImg from '@/assets/materials/coconut-fiber.jpg';

import glassImg from '@/assets/materials/glass.jpg';
import ceramicImg from '@/assets/materials/ceramic.jpg';
import carbonFiberImg from '@/assets/materials/carbon-fiber.jpg';
import concreteImg from '@/assets/materials/concrete.jpg';
import graniteImg from '@/assets/materials/granite.jpg';
import terracottaImg from '@/assets/materials/terracotta.jpg';
import cementImg from '@/assets/materials/cement.jpg';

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
  'iron-cast': ironCastImg,
  'copper-primary': copperImg,
  'copper-recycled': copperImg,
  'brass': brassImg,
  'bronze': bronzeImg,
  'magnesium': magnesiumImg,
  'titanium': titaniumImg,
  'zinc-diecast': zincImg,
  'nickel': nickelImg,
  'tin': silverImg, // Uses silver as tin is similar silvery appearance
  'chromium': nickelImg,
  'tungsten': steelImg,
  'molybdenum': steelImg,
  'gold': goldImg,
  'silver': silverImg,
  'platinum': silverImg,
  'pewter': silverImg,
  'graphite': ironCastImg,
  
  // Plastics & Polymers
  'abs': plasticBlackImg,
  'asa': plasticBlackImg,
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
  'ps-general': plasticWhiteImg,
  'eps': epsFoamImg,
  'epp': epsFoamImg,
  'pbt': plasticWhiteImg,
  'peek': plasticBlackImg,
  'ptfe': ptfeImg,
  'ppsu': plasticClearImg,
  'tpu': siliconeImg,
  'tpe': siliconeImg,
  'polyurethane': siliconeImg,
  'pom': plasticWhiteImg,
  'silicone': siliconeImg,
  'pmma': acrylicImg,
  'eva': plasticClearImg,
  'pva': plasticClearImg,
  'cellulose-acetate': plasticClearImg,
  'pcl': plasticWhiteImg,
  'melamine-formaldehyde': plasticWhiteImg,
  'phenol-formaldehyde': plasticBlackImg,
  'urea-formaldehyde': plasticWhiteImg,
  'ionomer-resin': plasticClearImg,
  'lcp': plasticBlackImg,
  'smma': plasticClearImg,
  
  // Bio-Based & Natural
  'bamboo': bambooImg,
  'cork': corkImg,
  'hemp-fiber': hempImg,
  'hardwood': hardwoodImg,
  'softwood': bambooImg,
  'red-cedar': hardwoodImg,
  'douglas-fir': bambooImg,
  'poplar': bambooImg,
  'yew': hardwoodImg,
  'oak': oakImg,
  'beech': oakImg,
  'maple': oakImg,
  'teak': teakImg,
  'walnut': walnutImg,
  'birch': plywoodImg, // Birch is light colored like plywood
  'ash': oakImg,
  'aspen': bambooImg,
  'willow': bambooImg,
  'balsa': bambooImg,
  'hickory': oakImg,
  'pla': plaImg,
  'natural-rubber': rubberImg,
  'plywood': plywoodImg,
  'mdf': plywoodImg,
  'cardboard-recycled': cardboardImg,
  'rattan': rattanImg,
  'wheat-straw': hempImg,
  'sugarcane-bagasse': hempImg,
  'algae': plaImg,
  'mycelium': myceliumImg,
  'coconut-fiber': coconutFiberImg,
  'cellulose': cardboardImg,
  'silk': silkImg,
  'latex': rubberImg,
  'leather-bovine': leatherImg,
  'wool': woolImg,
  
  // Ceramics & Glass
  'glass-soda-lime': glassImg,
  'glass-borosilicate': glassImg,
  'glass-lead': glassImg,
  'glass-aluminosilicate': glassImg,
  'quartz': glassImg,
  'ceramic-porcelain': ceramicImg,
  'bone-china': ceramicImg,
  'earthenware': terracottaImg,
  'stoneware': ceramicImg,
  'terracotta': terracottaImg,
  'concrete': concreteImg,
  'cement': cementImg,
  'granite': graniteImg,
  'marble': glassImg, // Uses glass as marble generation failed
  'aluminium-oxide': ceramicImg,
  'silicon-carbide': carbonFiberImg,
  'boron-carbide': carbonFiberImg,
  'silicon-nitride': ceramicImg,
  'zirconium-oxide': ceramicImg,
  'carbon-fiber': carbonFiberImg,
  'glass-ceramic': glassImg,
  
  // Electronics
  'pcb-fr4': pcbImg,
  'lcd-panel': lcdImg,
  'li-ion-battery': batteryImg,
  'gold-plating': goldImg,
  'silver-plating': silverImg,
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
