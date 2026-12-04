
const OWID_URL =
  "https://ourworldindata.org/grapher/co-emissions-per-capita.csv?v=1&csvType=full&useColumnShortNames=false";

// Read one CSV row, respecting quoted fields.
function parseCSVLine(line) {
  const fields = [];
  let field = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (insideQuotes && line[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      fields.push(field);
      field = "";
    } else {
      field += char;
    }
  }

  fields.push(field);
  return fields;
}

export async function getNigeriaCO2Data() {
  try {
    const response = await fetch(OWID_URL);

    if (!response.ok) {
      throw new Error(`OWID API error: ${response.status}`);
    }

    const csvText = await response.text();
    const lines = csvText.trim().split(/\r?\n/);

    const headers = parseCSVLine(lines[0]);

    const entityIndex = headers.indexOf("Entity");
    const codeIndex = headers.indexOf("Code");
    const yearIndex = headers.indexOf("Year");

    const valueIndex = headers.findIndex(header =>
      /emission/i.test(header) && /per capita/i.test(header)
    );

    if ([entityIndex, yearIndex, valueIndex].includes(-1)) {
      throw new Error("Required OWID CSV columns were not found.");
    }

    const observations = [];

    for (let i = 1; i < lines.length; i++) {
      const row = parseCSVLine(lines[i]);

      const isNigeria = codeIndex >= 0
        ? row[codeIndex] === "NGA"
        : row[entityIndex] === "Nigeria";

      if (!isNigeria) continue;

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
