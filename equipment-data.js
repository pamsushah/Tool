// Curated equipment list for Calgary residential market
// Manual curation - update as needed

const EQUIPMENT = {
  heatPumps: [
    { id: 'hp1', make: 'Carrier', model: '25VNA836', capacity: 3, cost: 8500, efficiency: 10.2, maintenanceAnnual: 150 },
    { id: 'hp2', make: 'Lennox', model: 'XP25', capacity: 3, cost: 9200, efficiency: 10.5, maintenanceAnnual: 160 },
    { id: 'hp3', make: 'Trane', model: 'XV20i', capacity: 3, cost: 8900, efficiency: 10.3, maintenanceAnnual: 155 },
    { id: 'hp4', make: 'Daikin', model: 'DZ20VC', capacity: 2.5, cost: 7800, efficiency: 9.8, maintenanceAnnual: 140 },
    { id: 'hp5', make: 'Mitsubishi', model: 'PUZ-HA24NHA', capacity: 2, cost: 7200, efficiency: 11.0, maintenanceAnnual: 130 },
    { id: 'hp6', make: 'Bosch', model: 'IDM E 20', capacity: 2, cost: 6500, efficiency: 9.5, maintenanceAnnual: 120 },
    { id: 'hp7', make: 'Rheem', model: 'RP20', capacity: 3, cost: 8100, efficiency: 10.0, maintenanceAnnual: 145 },
    { id: 'hp8', make: 'American Standard', model: 'AccuComfort Platinum 20', capacity: 3, cost: 8700, efficiency: 10.4, maintenanceAnnual: 150 }
  ],
  heatStrips: [
    { id: 'hs1', make: 'Rheem', model: 'Econet 10kW', capacity: 10, cost: 450, maintenanceAnnual: 30 },
    { id: 'hs2', make: 'Lennox', model: 'HC10', capacity: 10, cost: 500, maintenanceAnnual: 35 },
    { id: 'hs3', make: 'Trane', model: 'TAM7A0C10', capacity: 10, cost: 480, maintenanceAnnual: 32 },
    { id: 'hs4', make: 'Carrier', model: 'FB4C 10kW', capacity: 10, cost: 470, maintenanceAnnual: 30 },
    { id: 'hs5', make: 'Goodman', model: 'HKS 10', capacity: 10, cost: 380, maintenanceAnnual: 25 },
    { id: 'hs6', make: 'Daikin', model: '10kW Aux Heat', capacity: 10, cost: 420, maintenanceAnnual: 28 }
  ],
  solarPanels: [
    { id: 'sp1', make: 'Canadian Solar', model: 'HiKu6', wattage: 430, costPerWatt: 2.8, efficiency: 21.3 },
    { id: 'sp2', make: 'LG', model: 'Neon R', wattage: 400, costPerWatt: 3.2, efficiency: 22.0 },
    { id: 'sp3', make: 'Panasonic', model: 'EverVolt', wattage: 410, costPerWatt: 3.0, efficiency: 21.7 },
    { id: 'sp4', make: 'REC', model: 'Alpha Pure', wattage: 420, costPerWatt: 2.9, efficiency: 21.9 },
    { id: 'sp5', make: 'Qcells', model: 'G10', wattage: 400, costPerWatt: 2.7, efficiency: 21.4 },
    { id: 'sp6', make: 'Silfab', model: 'Elite', wattage: 390, costPerWatt: 2.6, efficiency: 21.0 },
    { id: 'sp7', make: 'Trina Solar', model: 'Vertex', wattage: 425, costPerWatt: 2.7, efficiency: 21.2 },
    { id: 'sp8', make: 'Longi', model: 'Hi-MO 6', wattage: 435, costPerWatt: 2.6, efficiency: 21.5 }
  ]
};
