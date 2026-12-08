import { parseCSVLine } from "../utils/csvParser.js";

const OWID_URL =
  "https://ourworldindata.org/grapher/co-emissions-per-capita.csv?v=1&csvType=full&useColumnShortNames=false";

export async function getCO2Data(countryCode) {
  try {
    if (!countryCode) {
      throw new Error("A country code is required to retrieve CO2 data.");
    }

    const response = await fetch(OWID_URL);

    if (!response.ok) {
      throw new Error(`OWID API error: ${response.status}`);
    }

    const csvText = await response.text();
    const lines = csvText.trim().split(/\r?\n/);

    const headers = parseCSVLine(lines[0]);

    const codeIndex = headers.indexOf("Code");
    const yearIndex = headers.indexOf("Year");

    const valueIndex = headers.findIndex(header =>
      /emission/i.test(header) && /per capita/i.test(header)
    );

    if ([codeIndex, yearIndex, valueIndex].includes(-1)) {
      throw new Error("Required OWID CSV columns were not found.");
    }

    const observations = [];

    for (let i = 1; i < lines.length; i++) {
      const row = parseCSVLine(lines[i]);

      if (row[codeIndex] !== countryCode.toUpperCase()) {
        continue;
      }

      const year = Number(row[yearIndex]);
      const rawValue = row[valueIndex];

      if (rawValue === undefined || rawValue.trim() === "") {
        continue;
      }

      const value = Number(rawValue);

      if (Number.isFinite(year) && Number.isFinite(value)) {
        observations.push({ year, value });
      }
    }

    return observations.sort((a, b) => a.year - b.year);

  } catch (error) {
    console.error("Error retrieving OWID data:", error);
    throw error;
  }
}
