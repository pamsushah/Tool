(function () {
  'use strict';

  const CALGARY_CENTER = [51.0447, -114.0719];
  let solarData = {};
  let addressList = [];
  let map = null;
  let marker = null;

  function $(id) { return document.getElementById(id); }
  function qs(sel) { return document.querySelector(sel); }

  function normalizeAddress(addr) {
    if (!addr || typeof addr !== 'string') return '';
    return addr
      .toUpperCase()
      .replace(/,?\s*(CALGARY|AB|ALBERTA|CANADA).*$/i, '')
      .replace(/\s+/g, ' ')
      .replace(/\b(NW|NE|SW|SE)\b/gi, (m) => m.toUpperCase())
      .trim();
  }

  function addressVariants(addr) {
    const n = normalizeAddress(addr);
    const vars = [n];
    const replacements = [
      [' DR ', ' DRIVE '], [' DRIVE ', ' DR '],
      [' ST ', ' STREET '], [' STREET ', ' ST '],
      [' AVE ', ' AVENUE '], [' AVENUE ', ' AVE '],
      [' BLVD ', ' BV '], [' BV ', ' BLVD '],
      [' RD ', ' ROAD '], [' ROAD ', ' RD '],
      [' PL ', ' PLACE '], [' PLACE ', ' PL '],
      [' CR ', ' CRESCENT '], [' CRESCENT ', ' CR '],
      [' WY ', ' WAY '], [' WAY ', ' WY '],
      [' CI ', ' CRES '], [' CRES ', ' CI '],
      [' GD ', ' GREEN '], [' GR ', ' GREEN ']
    ];
    replacements.forEach(function (r) {
      if (n.includes(r[0])) vars.push(n.replace(r[0], r[1]));
    });
    return vars;
  }

  function loadSolarData() {
    const status = $('addressStatus');
    status.textContent = 'Loading solar data...';
    return fetch('SolarData.csv')
      .then((r) => r.text())
      .then((csv) => {
        const lines = csv.split(/\r?\n/);
        const re = /"([^"]*)","(\d+)","([\d.]+)","([\d.]+)"/;
        for (let i = 1; i < lines.length; i++) {
          const m = lines[i].match(re);
          if (m) {
            const addr = m[1].trim().toUpperCase();
            const panels = parseInt(m[2], 10) || 0;
            const ac = parseFloat(m[3]) || 0;
            const area = parseFloat(m[4]) || 0;
            if (addr && panels > 0) {
              if (!solarData[addr]) solarData[addr] = { panels: 0, annualKwh: 0, area: 0 };
              solarData[addr].panels += panels;
              solarData[addr].annualKwh += panels * ac;
              solarData[addr].area += area;
            }
          }
        }
        addressList = Object.keys(solarData).sort();
        status.textContent = 'Solar data loaded (' + addressList.length + ' addresses). Start typing your address above.';
        initAddressAutocomplete();
        initMap();
        return solarData;
      })
      .catch(function (err) {
        status.textContent = 'Solar data file not found. Place SolarData.csv in the same folder and serve over HTTP (e.g. python -m http.server 8000).';
        initAddressAutocomplete();
        initMap();
        return {};
      });
  }

  function findSolarForAddress(addr) {
    const vars = addressVariants(addr);
    for (let v = 0; v < vars.length; v++) {
      if (solarData[vars[v]]) return solarData[vars[v]];
    }
    const norm = vars[0];
    const keys = Object.keys(solarData);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === norm) return solarData[k];
      if (k.replace(/\s+/g, ' ') === norm.replace(/\s+/g, ' ')) return solarData[k];
      if (k.indexOf(norm) === 0 || norm.indexOf(k) === 0) return solarData[k];
    }
    return null;
  }

  function initAddressAutocomplete() {
    const input = $('address');
    const dropdown = $('addressDropdown');
    let debounceTimer;

    function showMatches(q) {
      const qnorm = q.trim().toUpperCase();
      if (qnorm.length < 2) {
        dropdown.classList.remove('visible');
        dropdown.innerHTML = '';
        return;
      }
      const matches = addressList.filter(function (addr) {
        return addr.indexOf(qnorm) >= 0;
      });
      if (matches.length === 0) {
        dropdown.innerHTML = '<div class="address-dropdown-item" style="cursor:default;color:var(--text-muted);">No matching addresses in database</div>';
      } else {
        dropdown.innerHTML = matches.slice(0, 50).map(function (addr) {
          return '<div class="address-dropdown-item" data-addr="' + addr.replace(/"/g, '&quot;') + '">' + addr + '</div>';
        }).join('');
      }
      dropdown.classList.add('visible');
    }

    function selectAddress(addr) {
      input.value = addr;
      dropdown.classList.remove('visible');
      dropdown.innerHTML = '';
      updateMapFromAddress(addr);
    }

    input.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () { showMatches(input.value); }, 150);
    });

    input.addEventListener('focus', function () {
      if (input.value.trim().length >= 2) showMatches(input.value);
    });

    input.addEventListener('blur', function () {
      setTimeout(function () { dropdown.classList.remove('visible'); }, 300);
    });

    dropdown.addEventListener('mousedown', function (e) {
      e.preventDefault();
      const item = e.target.closest('.address-dropdown-item[data-addr]');
      if (item) selectAddress(item.getAttribute('data-addr'));
    });
  }

  function initMap() {
    const mapEl = $('map');
    if (!mapEl) return;
    map = L.map('map').setView(CALGARY_CENTER, 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
  }

  function updateMapFromAddress(addr) {
    if (!map || !addr) return;
    const url = 'https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(addr + ', Calgary, Alberta, Canada') + '&format=json&limit=1';
    fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'CalgaryHomeEnergyTool/1.0' }
    })
      .then(function (r) { return r.json(); })
      .then(function (results) {
        if (results && results[0]) {
          const lat = parseFloat(results[0].lat);
          const lon = parseFloat(results[0].lon);
          map.setView([lat, lon], 16);
          if (marker) map.removeLayer(marker);
          marker = L.marker([lat, lon]).addTo(map);
        }
      })
      .catch(function () { /* geocode failed */ });
  }

  function getInputs() {
    const dwelling = CONFIG.dwellingTypes[$('dwellingType').value] || CONFIG.dwellingTypes.singleFamily;
    const install = CONFIG.installationCosts[$('installType').value] || CONFIG.installationCosts.retrofit;
    const elec = parseFloat($('electricityUsage').value) || CONFIG.defaultConsumption.electricityKwh;
    const heat = parseFloat($('heatingUsage').value) || CONFIG.defaultConsumption.heatingGj;
    const heatLoad = dwelling.heatLoad || 1;
    const mult = install.multiplier || 1;
    const priorityEl = qs('input[name="priority"]:checked');
    const priority = (priorityEl && priorityEl.value) || 'carbon';
    return { dwelling, install, elec, heat, heatLoad, mult, priority };
  }

  function calcSystems(addr, solar, inputs) {
    const { elec, heat, heatLoad, mult } = inputs;
    const r = CONFIG.utilityRates;
    const c = CONFIG.carbonFactors;

    const hp = EQUIPMENT.heatPumps[0];
    const hs = EQUIPMENT.heatStrips[0];
    const sp = EQUIPMENT.solarPanels[0];

    const heatKwh = heat * 277.778;
    const heatPumpCOP = hp.efficiency / 3.412;
    const heatPumpFraction = 0.65;
    const heatPumpKwh = (heatKwh * heatPumpFraction) / heatPumpCOP;
    const heatStripKwh = heatKwh * (1 - heatPumpFraction);
    const gasGj = heat;
    const gasCost = gasGj * (r.naturalGas + r.gasDelivery);
    const elecCost = elec * (r.electricity + r.electricityDelivery);
    const baselineUtility = elecCost + gasCost;
    const baselineCarbon = elec * c.electricity / 1000 + gasGj * c.naturalGas / 1000;

    const solarKwh = solar ? solar.annualKwh : 0;
    const maxPanels = solar ? solar.panels : 20;
    const panelW = sp.wattage;
    const panelsForSolar = solarKwh > 0 ? Math.min(maxPanels, Math.ceil(solarKwh / (panelW * 4))) : 0;
    const solarGen = panelsForSolar * panelW * 4;

    const systems = [];
    const gasFurnaceCost = 5000;
    const acCost = 4000;

    systems.push({
      id: 'gas-ac',
      name: 'Natural Gas + Central AC',
      capital: (gasFurnaceCost + acCost) * mult,
      utilityAnnual: baselineUtility,
      maintenanceAnnual: 200,
      carbonAnnual: baselineCarbon,
      equipment: ['Gas furnace', 'Central AC']
    });

    const hpCost = hp.cost * mult;
    const hsCost = hs.cost;
    systems.push({
      id: 'hp-electric',
      name: 'Heat Pump + Heat Strips',
      capital: (hpCost + hsCost) * mult,
      utilityAnnual: (elec + heatPumpKwh + heatStripKwh) * (r.electricity + r.electricityDelivery),
      maintenanceAnnual: hp.maintenanceAnnual + hs.maintenanceAnnual,
      carbonAnnual: ((elec + heatPumpKwh + heatStripKwh) * c.electricity) / 1000,
      equipment: [hp.make + ' ' + hp.model, hs.make + ' ' + hs.model]
    });

    systems.push({
      id: 'hp-gas',
      name: 'Heat Pump + Natural Gas Backup',
      capital: (hpCost + gasFurnaceCost * 0.5) * mult,
      utilityAnnual: (elec + heatPumpKwh) * (r.electricity + r.electricityDelivery) + gasGj * 0.35 * (r.naturalGas + r.gasDelivery),
      maintenanceAnnual: hp.maintenanceAnnual + 80,
      carbonAnnual: ((elec + heatPumpKwh) * c.electricity + gasGj * 0.35 * c.naturalGas) / 1000,
      equipment: [hp.make + ' ' + hp.model, 'Gas furnace (backup)']
    });

    if (solarKwh > 0 && panelsForSolar > 0) {
      const solarCost = panelsForSolar * panelW * sp.costPerWatt * mult;
      systems.push({
        id: 'solar-hp-electric',
        name: 'Solar + Heat Pump + Heat Strips',
        capital: (hpCost + hsCost + solarCost) * mult,
        utilityAnnual: Math.max(0, (elec + heatPumpKwh + heatStripKwh - solarGen)) * (r.electricity + r.electricityDelivery),
        maintenanceAnnual: hp.maintenanceAnnual + hs.maintenanceAnnual + panelsForSolar * 5,
        carbonAnnual: Math.max(0, (elec + heatPumpKwh + heatStripKwh - solarGen)) * c.electricity / 1000,
        equipment: [sp.make + ' ' + sp.model + ' (' + panelsForSolar + ' panels)', hp.make + ' ' + hp.model, hs.make + ' ' + hs.model]
      });
      systems.push({
        id: 'solar-hp-gas',
        name: 'Solar + Heat Pump + Gas Backup',
        capital: (hpCost + gasFurnaceCost * 0.5 + solarCost) * mult,
        utilityAnnual: Math.max(0, elec + heatPumpKwh - solarGen) * (r.electricity + r.electricityDelivery) + gasGj * 0.35 * (r.naturalGas + r.gasDelivery),
        maintenanceAnnual: hp.maintenanceAnnual + 80 + panelsForSolar * 5,
        carbonAnnual: (Math.max(0, elec + heatPumpKwh - solarGen) * c.electricity + gasGj * 0.35 * c.naturalGas) / 1000,
        equipment: [sp.make + ' ' + sp.model + ' (' + panelsForSolar + ' panels)', hp.make + ' ' + hp.model, 'Gas backup']
      });
      systems.push({
        id: 'solar-gas',
        name: 'Solar + Gas Furnace',
        capital: (gasFurnaceCost + acCost + solarCost) * mult,
        utilityAnnual: Math.max(0, elec - solarGen) * (r.electricity + r.electricityDelivery) + gasCost,
        maintenanceAnnual: 200 + panelsForSolar * 5,
        carbonAnnual: (Math.max(0, elec - solarGen) * c.electricity + gasGj * c.naturalGas) / 1000,
        equipment: [sp.make + ' ' + sp.model + ' (' + panelsForSolar + ' panels)', 'Gas furnace', 'Central AC']
      });
    }

    const baseline = systems[0];
    systems.forEach(function (s) {
      const savings = baseline.utilityAnnual - s.utilityAnnual;
      s.paybackYears = savings > 0 ? (s.capital - baseline.capital) / savings : 999;
      if (s.paybackYears < 0) s.paybackYears = 0;
    });
    return systems;
  }

  function rankByPriority(systems, priority) {
    const scores = systems.map(function (s, i) {
      const capRank = systems.slice().sort(function (a, b) { return a.capital - b.capital; }).findIndex(function (x) { return x.id === s.id; }) + 1;
      const utilRank = systems.slice().sort(function (a, b) { return a.utilityAnnual - b.utilityAnnual; }).findIndex(function (x) { return x.id === s.id; }) + 1;
      const carbRank = systems.slice().sort(function (a, b) { return a.carbonAnnual - b.carbonAnnual; }).findIndex(function (x) { return x.id === s.id; }) + 1;
      const payRank = systems.slice().sort(function (a, b) { return a.paybackYears - b.paybackYears; }).findIndex(function (x) { return x.id === s.id; }) + 1;
      let score = 0;
      if (priority === 'carbon') score = 4 / carbRank + 2 / utilRank + 1 / capRank + 1 / payRank;
      else if (priority === 'capital') score = 4 / capRank + 2 / utilRank + 1 / carbRank + 1 / payRank;
      else if (priority === 'utility') score = 4 / utilRank + 2 / capRank + 1 / carbRank + 1 / payRank;
      else score = 4 / payRank + 2 / utilRank + 1 / capRank + 1 / carbRank;
      return { system: s, score: score, index: i };
    });
    scores.sort(function (a, b) { return b.score - a.score; });
    return scores[0] ? scores[0].system : systems[0];
  }

  function formatCurrency(n) {
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);
  }

  function renderResults(systems, best, solar, addr) {
    $('resultsSection').classList.remove('hidden');
    const notice = $('solarDataNotice');
    if (solar) {
      notice.classList.remove('hidden');
      notice.innerHTML = 'Solar data for this address: ~' + Math.round(solar.panels) + ' panels, ~' + Math.round(solar.annualKwh) + ' kWh/year potential.';
    } else {
      notice.classList.add('hidden');
    }
    const rec = $('recommendation');
    rec.innerHTML = '<strong>Recommended for you:</strong> ' + best.name + ' — best fit for your priorities.';
    const tbody = $('comparisonBody');
    tbody.innerHTML = systems.map(function (s) {
      const isBest = s.id === best.id;
      return '<tr class="' + (isBest ? 'best' : '') + '">' +
        '<td>' + s.name + '</td>' +
        '<td>' + formatCurrency(s.capital) + '</td>' +
        '<td>' + formatCurrency(s.utilityAnnual) + '</td>' +
        '<td>' + formatCurrency(s.maintenanceAnnual) + '</td>' +
        '<td>' + s.carbonAnnual.toFixed(2) + '</td>' +
        '<td>' + (s.paybackYears < 100 ? s.paybackYears.toFixed(1) : '—') + '</td>' +
        '</tr>';
    }).join('');
    const eq = $('equipmentRecommendations');
    eq.innerHTML = '<h3>Recommended Equipment for Top Option</h3><ul>' + best.equipment.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ul>';
    eq.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function runCalculation() {
    const addr = $('address').value.trim();
    if (!addr) {
      $('addressStatus').textContent = 'Please enter or select an address from the list.';
      return;
    }
    $('addressStatus').textContent = 'Calculating...';
    const solar = findSolarForAddress(addr);
    const inputs = getInputs();
    const systems = calcSystems(addr, solar, inputs);
    const best = rankByPriority(systems, inputs.priority);
    renderResults(systems, best, solar, addr);
    updateMapFromAddress(addr);
    $('addressStatus').textContent = solar ? 'Solar data found for this address.' : 'No solar data for this address; using estimates.';
  }

  function printReport() {
    window.print();
  }

  $('calculateBtn').addEventListener('click', runCalculation);
  $('printBtn').addEventListener('click', printReport);

  loadSolarData();
})();
