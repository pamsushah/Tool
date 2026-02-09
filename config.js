// Fixed utility rates and assumptions for Calgary (as of 2025)
// Source: Alberta regulated rates, average market rates

const CONFIG = {
  utilityRates: {
    electricity: 0.1201,      // $/kWh - Alberta Rate of Last Resort avg
    naturalGas: 1.20,         // $/GJ - Alberta avg
    electricityDelivery: 0.05, // $/kWh - approximate delivery/admin
    gasDelivery: 2.50         // $/GJ - approximate delivery/admin
  },
  carbonFactors: {
    electricity: 0.69,  // kg CO2 per kWh - Alberta grid
    naturalGas: 49,     // kg CO2 per GJ
    solar: 0            // operational emissions
  },
  defaultConsumption: {
    electricityKwh: 7200,   // annual kWh (lights, appliances, cooling)
    heatingGj: 100,         // annual GJ for space heating
    hotWaterGj: 25          // annual GJ for water heating
  },
  installationCosts: {
    newHome: { multiplier: 1.0, description: 'New construction' },
    retrofit: { multiplier: 1.25, description: 'Retrofit existing' },
    majorRenovation: { multiplier: 1.15, description: 'During major reno' }
  },
  dwellingTypes: {
    singleFamily: { heatLoad: 1.0, label: 'Single-family home' },
    townhouse: { heatLoad: 0.75, label: 'Townhouse' },
    duplex: { heatLoad: 0.9, label: 'Duplex' },
    bungalow: { heatLoad: 1.1, label: 'Bungalow' }
  }
};
