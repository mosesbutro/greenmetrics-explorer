
import { getWorldBankIndicator } from "./services/worldBankAPI.js";
import { getNigeriaCO2Data } from "./services/owidAPI.js";
import { normalizeIndicator } from "./modules/indicators.js";

let indicators = [];

function inspectDataset(name, observations, unit) {
  if (observations.length === 0) {
    console.warn(`${name}: No observations available.`);
    return;
  }

  const years = observations.map(item => item.year);
  const latest = observations[observations.length - 1];

  const availableYears = new Set(years);

  const missingYears = [];

  for (let year = years[0]; year <= years[years.length - 1]; year++) {
    if (!availableYears.has(year)) {
      missingYears.push(year);
    }
  }

  console.log(`--- ${name} ---`);

  console.table({
    "Total observations": observations.length,
    "Earliest year": years[0],
    "Latest year": latest.year,
    "Latest value": latest.value,
    "Measurement unit": unit,
    "Missing years": missingYears.length
  });

  if (missingYears.length > 0) {
    console.log("Missing years:", missingYears);
  }
}

function displayIndicators(indicators) {
  const container = document.querySelector("#indicators-container");
  const loadingMessage = document.querySelector("#loading-message");

  loadingMessage.remove();

  indicators.forEach(indicator => {
    const card = document.createElement("article");
    card.classList.add("indicator-card");

    card.innerHTML = `
      <h3>${indicator.name}</h3>
      <p>${indicator.description}</p>
      <div class="indicator-value">
        <span>${indicator.latestObservation.value.toFixed(2)}</span>
        <small>${indicator.unit}</small>
      </div>
      <p>
        <strong>Reporting year:</strong>
        ${indicator.latestObservation.year}
      </p>
      <p>
        <strong>Historical coverage:</strong>
        ${indicator.earliestYear}–${indicator.latestYear}
      </p>
      <p>
        <strong>Data source:</strong>
        ${indicator.source}
      </p>
    `;

    container.appendChild(card);
  });
}

async function testAPIs() {
  try {
    const [forestData, renewableData, co2Data] =
      await Promise.all([
        getWorldBankIndicator("AG.LND.FRST.ZS"),
        getWorldBankIndicator("EG.FEC.RNEW.ZS"),
        getNigeriaCO2Data()
      ]);

const renewableIndicator = normalizeIndicator({
  id: "renewable-energy",
  name: "Renewable Energy Consumption",
  description: "Renewable energy consumption as a percentage of total final energy consumption.",
  unit: "% of final energy consumption",
  source: "World Bank",
  observations: renewableData
});

console.log("NORMALIZED RENEWABLE DATA:", renewableIndicator);
console.log("LATEST RENEWABLE OBSERVATION:", renewableIndicator.latestObservation);


const forestIndicator = normalizeIndicator({
  id: "forest-area",
  name: "Forest Area",
  description: "Forest area as a percentage of total land area.",
  unit: "% of land area",
  source: "World Bank",
  observations: forestData
});

const co2Indicator = normalizeIndicator({
  id: "co2-emissions",
  name: "CO2 Emissions Per Capita",
  description: "Annual CO2 emissions per person.",
  unit: "Tonnes per person",
  source: "Our World in Data",
  observations: co2Data
});

indicators = [
  forestIndicator,
  renewableIndicator,
  co2Indicator
];
console.log("ALL NORMALIZED INDICATORS:", indicators);
displayIndicators(indicators);      
            
inspectDataset(
  "Forest Area",
  forestData,
  "% of land area"
);

inspectDataset(
  "Renewable Energy",
  renewableData,
  "% of final energy consumption"
);

inspectDataset(
  "CO2 Emissions Per Capita",
  co2Data,
  "Tonnes per person"
);
      
    console.log("FOREST AREA DATA:", forestData);
    console.log("RENEWABLE ENERGY DATA:", renewableData);
    console.log("CO2 EMISSIONS DATA:", co2Data);

    console.log("Number of forest observations:", forestData.length);
    console.log("Number of renewable observations:", renewableData.length);
    console.log("Number of CO2 observations:", co2Data.length);

  } catch (error) {
    console.error("API testing failed:", error);
  }
}

testAPIs();

