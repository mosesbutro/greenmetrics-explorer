
export function normalizeIndicator({
  id,
  name,
  description,
  indicatorCode,
  unit,
  source,
  sourceUrl,
  country,
  countryCode,
  observations
}) {
  // Remove invalid observations and arrange valid records by year.
  const validObservations = observations
    .filter(item =>
      Number.isFinite(item.year) &&
      Number.isFinite(item.value)
    )
    .sort((a, b) => a.year - b.year);

  // Add the indicator and country information to every observation.
  const normalizedObservations = validObservations.map(item => ({
    countryName: country,
    countryCode,
    indicatorName: name,
    indicatorCode,
    year: item.year,
    value: item.value,
    unit,
    source,
    sourceUrl
  }));

  return {
    id,
    name,
    description,
    indicatorCode,
    unit,
    source,
    sourceUrl,
    country,
    countryCode,
    observations: normalizedObservations,
    totalObservations: normalizedObservations.length,
    latestObservation: normalizedObservations.at(-1) ?? null,
    earliestYear: normalizedObservations[0]?.year ?? null,
    latestYear: normalizedObservations.at(-1)?.year ?? null
  };
}
