const fs = require('fs');
const csv = fs.readFileSync('SolarData.csv', 'utf8');
const lines = csv.split('\n');
const data = {};
const csvRegex = /"([^"]*)","(\d+)","([\d.]+)","([\d.]+)"/;
for (let i = 1; i < lines.length; i++) {
  const m = lines[i].match(csvRegex);
  if (m) {
    const addr = m[1].trim().toUpperCase();
    const panels = parseInt(m[2]) || 0;
    const ac = parseFloat(m[3]) || 0;
    const area = parseFloat(m[4]) || 0;
    if (addr && panels > 0) {
      if (!data[addr]) data[addr] = { panels: 0, annualKwh: 0, area: 0 };
      data[addr].panels += panels;
      data[addr].annualKwh += panels * ac;
      data[addr].area += area;
    }
  }
}
fs.writeFileSync('solar-data.json', JSON.stringify(data));
console.log('Processed', Object.keys(data).length, 'unique addresses');
