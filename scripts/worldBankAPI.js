
const BASE_URL = "https://api.worldbank.org/v2/country";

export async function getWorldBankIndicator(indicatorCode, countryCode = "NGA") {
  const url = `${BASE_URL}/${countryCode}/indicator/${indicatorCode}?format=json&per_page=100`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`World Bank API error: ${response.status}`);
    }

    const result = await response.json();

    if (!Array.isArray(result) || !Array.isArray(result[1])) {
      throw new Error("Unexpected World Bank API response.");
    }

    const observations = result[1];

    return observations
      .filter(item => item.value !== null && item.date)
      .map(item => ({
        year: Number(item.date),
        value: Number(item.value)
      }))
      .filter(item => Number.isFinite(item.year) && Number.isFinite(item.value))
      .sort((a, b) => a.year - b.year);

  } catch (error) {
    console.error("Error retrieving World Bank data:", error);
    throw error;
  }
}
