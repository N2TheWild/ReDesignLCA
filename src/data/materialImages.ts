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

// Plastics - each with distinct image
import absImg from '@/assets/materials/abs.jpg';
import polypropyleneImg from '@/assets/materials/polypropylene.jpg';
import hdpeImg from '@/assets/materials/hdpe.jpg';
import ldpeImg from '@/assets/materials/ldpe.jpg';
import petImg from '@/assets/materials/pet.jpg';
import rpetImg from '@/assets/materials/rpet.jpg';
import pvcImg from '@/assets/materials/pvc.jpg';
import polycarbonateImg from '@/assets/materials/polycarbonate.jpg';
import nylonImg from '@/assets/materials/nylon.jpg';
import hipsImg from '@/assets/materials/hips.jpg';
import pomImg from '@/assets/materials/pom.jpg';
import peekImg from '@/assets/materials/peek.jpg';
import ptfeImg from '@/assets/materials/ptfe.jpg';
import tpuImg from '@/assets/materials/tpu.jpg';
import tpeImg from '@/assets/materials/tpe.jpg';
import polyurethaneImg from '@/assets/materials/polyurethane.jpg';
import evaImg from '@/assets/materials/eva.jpg';
import epsFoamImg from '@/assets/materials/eps-foam.jpg';
import celluloseAcetateImg from '@/assets/materials/cellulose-acetate.jpg';
import asaImg from '@/assets/materials/asa.jpg';
import pbtImg from '@/assets/materials/pbt.jpg';
import ppsuImg from '@/assets/materials/ppsu.jpg';
import lcpImg from '@/assets/materials/lcp.jpg';
import pvaImg from '@/assets/materials/pva.jpg';
import pmmaImg from '@/assets/materials/pmma.jpg';
import siliconeImg from '@/assets/materials/silicone.jpg';
import melamineImg from '@/assets/materials/melamine.jpg';
import ionomerImg from '@/assets/materials/ionomer.jpg';
import pclImg from '@/assets/materials/pcl.jpg';

// Bio-based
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

// Sustainable & Emerging
import phaImg from '@/assets/materials/pha.jpg';
import seaweedImg from '@/assets/materials/seaweed-biopolymer.jpg';
import myceliumLeatherImg from '@/assets/materials/mycelium-leather.jpg';
import cactusLeatherImg from '@/assets/materials/cactus-leather.jpg';
import coffeeGroundsImg from '@/assets/materials/coffee-grounds.jpg';
import flaxCompositeImg from '@/assets/materials/flax-composite.jpg';
import geopolymerImg from '@/assets/materials/geopolymer.jpg';
import compressedEarthImg from '@/assets/materials/compressed-earth.jpg';
import oceanPlasticImg from '@/assets/materials/ocean-plastic.jpg';
import moldedPulpImg from '@/assets/materials/molded-pulp.jpg';
import shellacImg from '@/assets/materials/shellac.jpg';
import juteImg from '@/assets/materials/jute.jpg';
import bacterialCelluloseImg from '@/assets/materials/bacterial-cellulose.jpg';
import spiderSilkImg from '@/assets/materials/spider-silk.jpg';
import ligninResinImg from '@/assets/materials/lignin-resin.jpg';
import riceHuskImg from '@/assets/materials/rice-husk.jpg';
import aircarbonImg from '@/assets/materials/aircarbon.jpg';
import econylImg from '@/assets/materials/econyl.jpg';

// Ceramics & Glass
import glassImg from '@/assets/materials/glass.jpg';
import ceramicImg from '@/assets/materials/ceramic.jpg';
import carbonFiberImg from '@/assets/materials/carbon-fiber.jpg';
import concreteImg from '@/assets/materials/concrete.jpg';
import graniteImg from '@/assets/materials/granite.jpg';
import terracottaImg from '@/assets/materials/terracotta.jpg';
import cementImg from '@/assets/materials/cement.jpg';

// Electronics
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
  'tin': silverImg,
  'chromium': nickelImg,
  'tungsten': steelImg,
  'molybdenum': steelImg,
  'gold': goldImg,
  'silver': silverImg,
  'platinum': silverImg,
  'pewter': silverImg,
  'graphite': ironCastImg,
  
  // Plastics & Polymers - each with accurate representation
  'abs': absImg,
  'asa': asaImg,
  'polycarbonate': polycarbonateImg,
  'polypropylene': polypropyleneImg,
  'hdpe': hdpeImg,
  'ldpe': ldpeImg,
  'pet-virgin': petImg,
  'rpet': rpetImg,
  'pvc-rigid': pvcImg,
  'nylon-6': nylonImg,
  'nylon-66': nylonImg,
  'hips': hipsImg,
  'ps-general': pmmaImg, // Clear polystyrene similar to acrylic
  'eps': epsFoamImg,
  'epp': epsFoamImg,
  'pbt': pbtImg,
  'peek': peekImg,
  'ptfe': ptfeImg,
  'ppsu': ppsuImg,
  'tpu': tpuImg,
  'tpe': tpeImg,
  'polyurethane': polyurethaneImg,
  'pom': pomImg,
  'silicone': siliconeImg,
  'pmma': pmmaImg,
  'eva': evaImg,
  'pva': pvaImg,
  'cellulose-acetate': celluloseAcetateImg,
  'pcl': pclImg,
  'melamine-formaldehyde': melamineImg,
  'phenol-formaldehyde': pbtImg, // Dark brown similar to black PBT
  'urea-formaldehyde': melamineImg,
  'ionomer-resin': ionomerImg,
  'lcp': lcpImg,
  'smma': pmmaImg, // Clear like PMMA
  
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
  'birch': plywoodImg,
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
  
  // Sustainable & Emerging Materials
  'pha': phaImg,
  'pef': phaImg,
  'bio-pe': phaImg,
  'bio-pet': phaImg,
  'pbs': phaImg,
  'seaweed-biopolymer': seaweedImg,
  'algae-foam': seaweedImg,
  'alginate': seaweedImg,
  'mycelium-composite': myceliumImg,
  'mycelium-leather': myceliumLeatherImg,
  'bagasse-fiber': hempImg,
  'rice-husk-composite': riceHuskImg,
  'wheat-straw-plastic': riceHuskImg,
  'coffee-grounds-composite': coffeeGroundsImg,
  'flax-fiber-composite': flaxCompositeImg,
  'hemp-fiber-composite': hempImg,
  'jute-composite': juteImg,
  'pinatex': myceliumLeatherImg,
  'apple-leather': myceliumLeatherImg,
  'cactus-leather': cactusLeatherImg,
  'bacterial-cellulose': bacterialCelluloseImg,
  'geopolymer-concrete': geopolymerImg,
  'lc3-cement': geopolymerImg,
  'compressed-earth-blocks': compressedEarthImg,
  'ocean-plastic': oceanPlasticImg,
  'econyl-nylon': econylImg,
  'dry-molded-fiber': moldedPulpImg,
  'molded-pulp': moldedPulpImg,
  'lignin-resin': ligninResinImg,
  'soy-resin': ligninResinImg,
  'shellac': shellacImg,
  'aircarbon-phb': aircarbonImg,
  'protein-plastics': bacterialCelluloseImg,
  'spider-silk-synthetic': spiderSilkImg,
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
  'marble': glassImg,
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
  'epoxy-resin': polycarbonateImg,
  'solder': steelImg,
  'silicon-wafer': glassImg,
  'ferrite-core': steelImg,
  
  // Coatings & Paints
  'waterborne-acrylic': pmmaImg,
  'waterborne-latex': pmmaImg,
  'solventborne-alkyd': pmmaImg,
  'epoxy-coating': polycarbonateImg,
  'waterborne-epoxy': polycarbonateImg,
  'powder-coating': polypropyleneImg,
  'polyurethane-coating': polycarbonateImg,
  'zero-voc-interior': pmmaImg,
  'architectural-primer': hipsImg,
  
  // Footwear-Specific Materials
  'synthetic-leather-pu': polycarbonateImg,
  'synthetic-leather-pvc': pvcImg,
  'cotton-canvas': cardboardImg,
  'polyester-fabric': nylonImg,
  'knit-polyester': nylonImg,
  'pu-foam': polyurethaneImg,
  'bio-eva': evaImg,
  'synthetic-rubber': rubberImg,
  'carbon-rubber': rubberImg,
  'recycled-rubber': rubberImg,
  'pinatex': myceliumImg,
  'apple-leather': myceliumImg,
  'recycled-cotton': cardboardImg,
  'recycled-wool': woolImg,
  'algae-foam': plaImg,
};

export const getMaterialImage = (materialId: string): string | undefined => {
  return materialImages[materialId];
};
