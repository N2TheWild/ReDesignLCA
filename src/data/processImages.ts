// Process images mapping
// Maps process IDs to their corresponding image imports

import cncMachiningImg from '@/assets/processes/cnc-machining.jpg';
import conventionalMachiningImg from '@/assets/processes/conventional-machining.jpg';
import turningImg from '@/assets/processes/turning.jpg';
import electronBeamMachiningImg from '@/assets/processes/electron-beam-machining.jpg';
import plasmaArcCuttingImg from '@/assets/processes/plasma-arc-cutting.jpg';
import grindingImg from '@/assets/processes/grinding.jpg';
import stampingImg from '@/assets/processes/stamping.jpg';
import laserCuttingImg from '@/assets/processes/laser-cutting.jpg';
import waterJetCuttingImg from '@/assets/processes/water-jet-cutting.jpg';
import wireEdmImg from '@/assets/processes/wire-edm.jpg';
import dieCuttingImg from '@/assets/processes/die-cutting.jpg';
import chemicalMillingImg from '@/assets/processes/chemical-milling.jpg';
import sheetMetalFormingImg from '@/assets/processes/sheet-metal-forming.jpg';
import thermoformingImg from '@/assets/processes/thermoforming.jpg';
import metalSpinningImg from '@/assets/processes/metal-spinning.jpg';
import hydroformingImg from '@/assets/processes/hydroforming.jpg';
import superformingAluminumImg from '@/assets/processes/superforming-aluminum.jpg';
import oxyacetyleneCuttingImg from '@/assets/processes/oxyacetylene-cutting.jpg';
import bendingPlywoodImg from '@/assets/processes/bending-plywood.jpg';
import pressingPlywoodImg from '@/assets/processes/pressing-plywood.jpg';
import extrusionPlasticImg from '@/assets/processes/extrusion-plastic.jpg';
import extrusionMetalImg from '@/assets/processes/extrusion-metal.jpg';
import pultrusionImg from '@/assets/processes/pultrusion.jpg';
import rollFormingImg from '@/assets/processes/roll-forming.jpg';
import calenderingImg from '@/assets/processes/calendering.jpg';
import blownFilmImg from '@/assets/processes/blown-film.jpg';
import wireDrawingImg from '@/assets/processes/wire-drawing.jpg';
import rotarySwagingImg from '@/assets/processes/rotary-swaging.jpg';
import veneerCuttingImg from '@/assets/processes/veneer-cutting.jpg';
import blowMoldingImg from '@/assets/processes/blow-molding.jpg';
import injectionBlowMoldingImg from '@/assets/processes/injection-blow-molding.jpg';
import extrusionBlowMoldingImg from '@/assets/processes/extrusion-blow-molding.jpg';
import rotationalMoldingImg from '@/assets/processes/rotational-molding.jpg';
import dipMoldingImg from '@/assets/processes/dip-molding.jpg';
import slipCastingImg from '@/assets/processes/slip-casting.jpg';
import glassBlowingImg from '@/assets/processes/glass-blowing.jpg';
import glassPressBlowImg from '@/assets/processes/glass-press-blow.jpg';
import filamentWindingImg from '@/assets/processes/filament-winding.jpg';
import autoclaveMoldingImg from '@/assets/processes/autoclave-molding.jpg';
import vacuumInfusionImg from '@/assets/processes/vacuum-infusion.jpg';
import centrifugalCastingImg from '@/assets/processes/centrifugal-casting.jpg';
import electroformingImg from '@/assets/processes/electroforming.jpg';
import paperPulpMoldingImg from '@/assets/processes/paper-pulp-molding.jpg';
import sinteringImg from '@/assets/processes/sintering.jpg';
import hotIsostaticPressingImg from '@/assets/processes/hot-isostatic-pressing.jpg';
import coldIsostaticPressingImg from '@/assets/processes/cold-isostatic-pressing.jpg';
import compressionMoldingImg from '@/assets/processes/compression-molding.jpg';
import transferMoldingImg from '@/assets/processes/transfer-molding.jpg';
import foamMoldingImg from '@/assets/processes/foam-molding.jpg';
import forgingImg from '@/assets/processes/forging.jpg';
import powderForgingImg from '@/assets/processes/powder-forging.jpg';
import injectionMoldingImg from '@/assets/processes/injection-molding.jpg';
import reactionInjectionMoldingImg from '@/assets/processes/reaction-injection-molding.jpg';
import gasAssistedInjectionImg from '@/assets/processes/gas-assisted-injection.jpg';
import mucellInjectionImg from '@/assets/processes/mucell-injection.jpg';
import insertMoldingImg from '@/assets/processes/insert-molding.jpg';
import overmoldingImg from '@/assets/processes/overmolding.jpg';
import metalInjectionMoldingImg from '@/assets/processes/metal-injection-molding.jpg';
import ceramicInjectionMoldingImg from '@/assets/processes/ceramic-injection-molding.jpg';
import dieCastingImg from '@/assets/processes/die-casting.jpg';
import highPressureDieCastingImg from '@/assets/processes/high-pressure-die-casting.jpg';
import investmentCastingImg from '@/assets/processes/investment-casting.jpg';
import sandCastingImg from '@/assets/processes/sand-casting.jpg';
import gravityDieCastingImg from '@/assets/processes/gravity-die-casting.jpg';
import glassPressingImg from '@/assets/processes/glass-pressing.jpg';
import fdmFffImg from '@/assets/processes/fdm-fff.jpg';
import slaImg from '@/assets/processes/sla.jpg';
import slsImg from '@/assets/processes/sls.jpg';
import dmlsSlmImg from '@/assets/processes/dmls-slm.jpg';
import binderJettingImg from '@/assets/processes/binder-jetting.jpg';
import materialJettingImg from '@/assets/processes/material-jetting.jpg';
import electronBeamMeltingImg from '@/assets/processes/electron-beam-melting.jpg';
import contourCraftingImg from '@/assets/processes/contour-crafting.jpg';
import anodizingImg from '@/assets/processes/anodizing.jpg';
import chromePlatingImg from '@/assets/processes/chrome-plating.jpg';

// Mapping from process ID to image
export const processImages: Record<string, string> = {
  // Cut from Solid
  'cnc-machining': cncMachiningImg,
  'conventional-machining': conventionalMachiningImg,
  'turning': turningImg,
  'electron-beam-machining': electronBeamMachiningImg,
  'plasma-arc-cutting': plasmaArcCuttingImg,
  'grinding': grindingImg,
  
  // Sheet Processing
  'stamping': stampingImg,
  'laser-cutting': laserCuttingImg,
  'water-jet-cutting': waterJetCuttingImg,
  'wire-edm': wireEdmImg,
  'die-cutting': dieCuttingImg,
  'chemical-milling': chemicalMillingImg,
  'sheet-metal-forming': sheetMetalFormingImg,
  'thermoforming': thermoformingImg,
  'metal-spinning': metalSpinningImg,
  'hydroforming': hydroformingImg,
  'superforming-aluminum': superformingAluminumImg,
  'oxyacetylene-cutting': oxyacetyleneCuttingImg,
  'bending-plywood': bendingPlywoodImg,
  'pressing-plywood': pressingPlywoodImg,
  
  // Continuous
  'extrusion-plastic': extrusionPlasticImg,
  'extrusion-metal': extrusionMetalImg,
  'pultrusion': pultrusionImg,
  'roll-forming': rollFormingImg,
  'calendering': calenderingImg,
  'blown-film': blownFilmImg,
  'wire-drawing': wireDrawingImg,
  'rotary-swaging': rotarySwagingImg,
  'veneer-cutting': veneerCuttingImg,
  
  // Thin & Hollow
  'blow-molding': blowMoldingImg,
  'injection-blow-molding': injectionBlowMoldingImg,
  'stretch-blow-molding': injectionBlowMoldingImg,
  'extrusion-blow-molding': extrusionBlowMoldingImg,
  'rotational-molding': rotationalMoldingImg,
  'dip-molding': dipMoldingImg,
  'slip-casting': slipCastingImg,
  'glass-blowing': glassBlowingImg,
  'glass-press-blow': glassPressBlowImg,
  'filament-winding': filamentWindingImg,
  'autoclave-molding': autoclaveMoldingImg,
  'vacuum-infusion': vacuumInfusionImg,
  'centrifugal-casting': centrifugalCastingImg,
  'electroforming': electroformingImg,
  'paper-pulp-molding': paperPulpMoldingImg,
  
  // Into Solid
  'sintering': sinteringImg,
  'hot-isostatic-pressing': hotIsostaticPressingImg,
  'cold-isostatic-pressing': coldIsostaticPressingImg,
  'compression-molding': compressionMoldingImg,
  'transfer-molding': transferMoldingImg,
  'foam-molding': foamMoldingImg,
  'forging': forgingImg,
  'powder-forging': powderForgingImg,
  
  // Complex Molding
  'injection-molding': injectionMoldingImg,
  'reaction-injection-molding': reactionInjectionMoldingImg,
  'gas-assisted-injection': gasAssistedInjectionImg,
  'mucell-injection': mucellInjectionImg,
  'insert-molding': insertMoldingImg,
  'overmolding': overmoldingImg,
  'metal-injection-molding': metalInjectionMoldingImg,
  'ceramic-injection-molding': ceramicInjectionMoldingImg,
  'die-casting': dieCastingImg,
  'high-pressure-die-casting': highPressureDieCastingImg,
  'investment-casting': investmentCastingImg,
  'sand-casting': sandCastingImg,
  'gravity-die-casting': gravityDieCastingImg,
  'glass-pressing': glassPressingImg,
  
  // Advanced Manufacturing
  'fdm-fff': fdmFffImg,
  'sla': slaImg,
  'sls': slsImg,
  'dmls-slm': dmlsSlmImg,
  'binder-jetting': binderJettingImg,
  'material-jetting': materialJettingImg,
  'electron-beam-melting': electronBeamMeltingImg,
  'contour-crafting': contourCraftingImg,
  
  // Finishing
  'anodizing': anodizingImg,
  'chrome-plating': chromePlatingImg,
  'electropolishing': chromePlatingImg, // Reuse chrome plating
  'galvanizing': stampingImg, // Fallback
  'sandblasting': grindingImg, // Similar process look
  'shot-peening': grindingImg,
  'polishing': chromePlatingImg,
  'deburring': grindingImg,
  'case-hardening': sinteringImg,
  'heat-treatment': sinteringImg,
  'laser-engraving': laserCuttingImg,
  'screen-printing': dieCuttingImg,
  'pad-printing': dieCuttingImg,
  'thermal-spray': plasmaArcCuttingImg,
  'pvd-coating': anodizingImg,
};

export const getProcessImage = (processId: string): string | undefined => {
  return processImages[processId];
};
