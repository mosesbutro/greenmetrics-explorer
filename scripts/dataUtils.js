
export function normalizeIndicator({
  id,
  name,
  description,
  unit,
  source,
  observations
}) {
  const validObservations = observations
    .filter(item =>
      Number.isFinite(item.year) &&
      Number.isFinite(item.value)
    )
    .sort((a, b) => a.year - b.year);

  return {
    id,
    name,
    description,
    unit,
    source,
    country: "Nigeria",
    countryCode: "NGA",
    observations: validObservations,
    totalObservations: validObservations.length,
    latestObservation: validObservations.at(-1) ?? null,
    earliestYear: validObservations[0]?.year ?? null,
    latestYear: validObservations.at(-1)?.year ?? null
  };
}
