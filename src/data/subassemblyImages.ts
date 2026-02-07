// Subassembly images mapping
// Maps subassembly name patterns to their corresponding images

import stepperMotor from '@/assets/subassemblies/stepper-motor.jpg';
import dcMotor from '@/assets/subassemblies/dc-motor.jpg';
import batteryPack from '@/assets/subassemblies/battery-pack.jpg';
import pcb from '@/assets/subassemblies/pcb.jpg';
import microcontroller from '@/assets/subassemblies/microcontroller.jpg';
import displayModule from '@/assets/subassemblies/display-module.jpg';
import servoMotor from '@/assets/subassemblies/servo-motor.jpg';
import linearActuator from '@/assets/subassemblies/linear-actuator.jpg';
import gearbox from '@/assets/subassemblies/gearbox.jpg';
import heatsink from '@/assets/subassemblies/heatsink.jpg';
import coolingFan from '@/assets/subassemblies/cooling-fan.jpg';
import powerSupply from '@/assets/subassemblies/power-supply.jpg';
import sensorImu from '@/assets/subassemblies/sensor-imu.jpg';
import gpsModule from '@/assets/subassemblies/gps-module.jpg';
import solenoidValve from '@/assets/subassemblies/solenoid-valve.jpg';
import heatingElement from '@/assets/subassemblies/heating-element.jpg';
import inverter from '@/assets/subassemblies/inverter.jpg';
import relay from '@/assets/subassemblies/relay.jpg';
import wireHarness from '@/assets/subassemblies/wire-harness.jpg';
import cameraModule from '@/assets/subassemblies/camera-module.jpg';
import usbConnector from '@/assets/subassemblies/usb-connector.jpg';
import transformer from '@/assets/subassemblies/transformer.jpg';
import enclosure from '@/assets/subassemblies/enclosure.jpg';
import hydraulicCylinder from '@/assets/subassemblies/hydraulic-cylinder.jpg';
import acMotor from '@/assets/subassemblies/ac-motor.jpg';
import compressor from '@/assets/subassemblies/compressor.jpg';
import pumpMotor from '@/assets/subassemblies/pump-motor.jpg';
import ledModule from '@/assets/subassemblies/led-module.jpg';
import batteryCell from '@/assets/subassemblies/battery-cell.jpg';
import motorController from '@/assets/subassemblies/motor-controller.jpg';
import speaker from '@/assets/subassemblies/speaker.jpg';
import contactor from '@/assets/subassemblies/contactor.jpg';
import bearing from '@/assets/subassemblies/bearing.jpg';
import capacitor from '@/assets/subassemblies/capacitor.jpg';
import tecCooler from '@/assets/subassemblies/tec-cooler.jpg';
import dcDcConverter from '@/assets/subassemblies/dc-dc-converter.jpg';
import mosfet from '@/assets/subassemblies/mosfet.jpg';
import terminalBlock from '@/assets/subassemblies/terminal-block.jpg';
import powerConnector from '@/assets/subassemblies/power-connector.jpg';
import supercapacitor from '@/assets/subassemblies/supercapacitor.jpg';
import chargerModule from '@/assets/subassemblies/charger-module.jpg';
import inductor from '@/assets/subassemblies/inductor.jpg';
import inductionCoil from '@/assets/subassemblies/induction-coil.jpg';

// Pattern matching rules for subassembly names
// Order matters - more specific patterns should come first
const imagePatterns: { pattern: RegExp; image: string }[] = [
  // Motors
  { pattern: /stepper|nema/i, image: stepperMotor },
  { pattern: /servo/i, image: servoMotor },
  { pattern: /ac.*motor|induction.*motor/i, image: acMotor },
  { pattern: /brushless|bldc/i, image: dcMotor },
  { pattern: /dc.*motor|gear.*motor/i, image: dcMotor },
  { pattern: /fan.*motor/i, image: coolingFan },
  { pattern: /pump.*motor/i, image: pumpMotor },
  { pattern: /electric.*motor/i, image: acMotor },
  
  // Batteries
  { pattern: /18650|battery.*cell/i, image: batteryCell },
  { pattern: /li-ion.*pack|lifepo4|battery.*pack|nimh/i, image: batteryPack },
  { pattern: /supercapacitor/i, image: supercapacitor },
  
  // Electronics
  { pattern: /microcontroller|mcu|arm.*cortex/i, image: microcontroller },
  { pattern: /pcb|circuit.*board/i, image: pcb },
  { pattern: /oled|display|lcd/i, image: displayModule },
  { pattern: /camera/i, image: cameraModule },
  { pattern: /gps/i, image: gpsModule },
  { pattern: /imu|accelerometer|gyro|sensor.*module/i, image: sensorImu },
  { pattern: /led.*module/i, image: ledModule },
  { pattern: /speaker/i, image: speaker },
  { pattern: /usb/i, image: usbConnector },
  { pattern: /charger.*module/i, image: chargerModule },
  
  // Power electronics
  { pattern: /inverter/i, image: inverter },
  { pattern: /dc-dc|converter/i, image: dcDcConverter },
  { pattern: /motor.*controller|driver/i, image: motorController },
  { pattern: /power.*supply|psu/i, image: powerSupply },
  { pattern: /transformer/i, image: transformer },
  { pattern: /mosfet|power.*module/i, image: mosfet },
  { pattern: /power.*management|pmic/i, image: pcb },
  
  // Electrical components
  { pattern: /relay/i, image: relay },
  { pattern: /contactor/i, image: contactor },
  { pattern: /solenoid/i, image: solenoidValve },
  { pattern: /heating.*element/i, image: heatingElement },
  { pattern: /induction.*coil/i, image: inductionCoil },
  { pattern: /terminal.*block/i, image: terminalBlock },
  { pattern: /wire.*harness/i, image: wireHarness },
  { pattern: /power.*connector|xt60/i, image: powerConnector },
  { pattern: /capacitor.*bank/i, image: capacitor },
  { pattern: /inductor/i, image: inductor },
  
  // Mechanical
  { pattern: /linear.*actuator/i, image: linearActuator },
  { pattern: /hydraulic.*cylinder/i, image: hydraulicCylinder },
  { pattern: /gearbox|planetary/i, image: gearbox },
  { pattern: /enclosure|case|housing/i, image: enclosure },
  { pattern: /bearing/i, image: bearing },
  { pattern: /compressor/i, image: compressor },
  
  // Thermal
  { pattern: /heatsink|heat.*sink/i, image: heatsink },
  { pattern: /thermoelectric|tec|peltier/i, image: tecCooler },
  { pattern: /cooling.*fan|fan/i, image: coolingFan },
];

// Category fallback images
const categoryFallbacks: Record<string, string> = {
  electrical: dcMotor,
  electronics: pcb,
  mechanical: gearbox,
  thermal: heatsink,
  power: powerSupply,
  batteries: batteryPack,
  sensors: sensorImu,
  general: pcb,
};

/**
 * Get the appropriate image for a subassembly based on its name and category
 */
export function getSubassemblyImage(name: string, category?: string | null): string | null {
  // Try to match by name pattern first
  for (const { pattern, image } of imagePatterns) {
    if (pattern.test(name)) {
      return image;
    }
  }
  
  // Fall back to category-based image
  if (category && categoryFallbacks[category]) {
    return categoryFallbacks[category];
  }
  
  // Default fallback
  return categoryFallbacks.general;
}
