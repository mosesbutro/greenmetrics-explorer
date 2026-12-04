
import { getWorldBankIndicator } from "./services/worldBankAPI.js";
import { getNigeriaCO2Data } from "./services/owidAPI.js";
import { normalizeIndicator } from "./modules/indicators.js";
import { displayIndicators } from "./modules/dashboard.js";
import { renderHistoricalChart } from "./modules/charts.js";

let indicators = [];


function displayIndicatorInfo(indicator) {
  const container = document.querySelector("#indicator-info-content");

  container.replaceChildren();

  const description = document.createElement("p");
  description.textContent = indicator.description;

  const country = document.createElement("p");
  country.innerHTML = `<strong>Country:</strong> ${indicator.country}`;

  const unit = document.createElement("p");
  unit.innerHTML = `<strong>Measurement unit:</strong> ${indicator.unit}`;

  const coverage = document.createElement("p");
  coverage.innerHTML =
    `<strong>Historical coverage:</strong> ${indicator.earliestYear} to ${indicator.latestYear}`;

  const source = document.createElement("p");
  source.append("Data source: ");

  const sourceLink = document.createElement("a");
  sourceLink.href = indicator.sourceUrl;
  sourceLink.textContent = indicator.source;
  sourceLink.target = "_blank";
  sourceLink.rel = "noopener noreferrer";

  source.appendChild(sourceLink);

  container.append(
    description,
    country,
    unit,
    coverage,
    source
  );
}


function setupIndicatorFilter() {
  const filter = document.querySelector("#indicator-filter");
  const startYearFilter = document.querySelector("#start-year-filter");
  const endYearFilter = document.querySelector("#end-year-filter");
  const chartCards = document.querySelectorAll(".chart-card");

  // Connect each chart to its corresponding normalized indicator.
  const chartConfigurations = [
    {
      chartId: "forest-chart",
      indicatorId: "forest-area"
    },
    {
      chartId: "renewable-chart",
      indicatorId: "renewable-energy"
    },
    {
      chartId: "co2-chart",
      indicatorId: "co2-emissions"
    }
  ];

  function populateYearOptions(select, years) {
    select.replaceChildren();

    years.forEach(year => {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      select.appendChild(option);
    });
  }

  function updateYearFilters(selectedIndicator) {
    const years = selectedIndicator.observations.map(
      observation => observation.year
    );

    populateYearOptions(startYearFilter, years);
    populateYearOptions(endYearFilter, years);

    // Initially display the complete available date range.
    startYearFilter.value = years[0];
    endYearFilter.value = years[years.length - 1];
  }

  function updateVisibleChart() {
    const selectedChart = chartConfigurations.find(
      item => item.chartId === filter.value
    );

    chartCards.forEach(card => {
      card.hidden =
        card.querySelector(".chart-container").id !== filter.value;
    });

    const selectedIndicator = indicators.find(
      item => item.id === selectedChart.indicatorId
    );

    displayIndicatorInfo(selectedIndicator);
    updateYearFilters(selectedIndicator);
    updateSelectedChart(selectedIndicator, selectedChart.chartId);
  }

  function updateSelectedChart(selectedIndicator, chartId) {
    let startYear = Number(startYearFilter.value);
    let endYear = Number(endYearFilter.value);

    // Keep the selected year range in chronological order.
    if (startYear > endYear) {
      endYearFilter.value = startYear;
      endYear = startYear;
    }

    const filteredObservations = selectedIndicator.observations.filter(
      observation =>
        observation.year >= startYear &&
        observation.year <= endYear
    );

    renderHistoricalChart(chartId, {
      ...selectedIndicator,
      observations: filteredObservations
    });
  }

  filter.addEventListener("change", updateVisibleChart);

  startYearFilter.addEventListener("change", () => {
    const selectedChart = chartConfigurations.find(
      item => item.chartId === filter.value
    );

    const selectedIndicator = indicators.find(
      item => item.id === selectedChart.indicatorId
    );

    updateSelectedChart(selectedIndicator, selectedChart.chartId);
  });

  endYearFilter.addEventListener("change", () => {
    const selectedChart = chartConfigurations.find(
      item => item.chartId === filter.value
    );

    const selectedIndicator = indicators.find(
      item => item.id === selectedChart.indicatorId
    );

    updateSelectedChart(selectedIndicator, selectedChart.chartId);
  });

  // Initialize the selected chart and its year options.
  updateVisibleChart();
}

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

async function testAPIs() {
  try {
    // Load indicator and country configuration.
    const configResponse = await fetch("./src/data/indicators.json");

    if (!configResponse.ok) {
      throw new Error("Unable to load indicator configuration.");
    }

    const config = await configResponse.json();

    console.log("LOADED INDICATOR CONFIGURATION:", config);

    const { country, indicators: indicatorSettings } = config;

    const forestConfig = indicatorSettings.find(
      indicator => indicator.id === "forest-area"
    );

    const renewableConfig = indicatorSettings.find(
      indicator => indicator.id === "renewable-energy"
    );

    const co2Config = indicatorSettings.find(
      indicator => indicator.id === "co2-emissions"
    );

    const [forestData, renewableData, co2Data] =
      await Promise.all([
        getWorldBankIndicator(
          forestConfig.indicatorCode,
          country.code
        ),
        getWorldBankIndicator(
          renewableConfig.indicatorCode,
          country.code
        ),
        getNigeriaCO2Data()
      ]);

    const forestIndicator = normalizeIndicator({
      ...forestConfig,
      country: country.name,
      countryCode: country.code,
      observations: forestData
    });

    const renewableIndicator = normalizeIndicator({
      ...renewableConfig,
      country: country.name,
      countryCode: country.code,
      observations: renewableData
    });

    const co2Indicator = normalizeIndicator({
      ...co2Config,
      country: country.name,
      countryCode: country.code,
      observations: co2Data
    });

indicators = [
  forestIndicator,
  renewableIndicator,
  co2Indicator
];
console.log("ALL NORMALIZED INDICATORS:", indicators);
displayIndicators(indicators);
renderHistoricalChart("forest-chart", forestIndicator);
renderHistoricalChart("renewable-chart", renewableIndicator);
renderHistoricalChart("co2-chart", co2Indicator);
setupIndicatorFilter();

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

function setupMobileNavigation() {
  const menuToggle = document.querySelector("#menu-toggle");
  const navigation = document.querySelector("#main-navigation");

  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });
}
setupMobileNavigation();