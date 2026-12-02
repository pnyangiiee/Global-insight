const validNumber = value => typeof value === "number" && Number.isFinite(value);

function latestByCountry(rows) {
  const result = new Map();
  for (const row of rows || []) {
    const code = row.countryiso3code;
    if (!code || !validNumber(row.value)) continue;
    const previous = result.get(code);
    if (!previous || Number(row.date) > Number(previous.year)) {
      result.set(code, { value: row.value, year: row.date });
    }
  }
  return result;
}

export function combineCountryData(countryRows, worldBank) {
  const maps = {
    gdp: latestByCountry(worldBank.gdp),
    gdpPerCapita: latestByCountry(worldBank.gdpPerCapita),
    lifeExpectancy: latestByCountry(worldBank.lifeExpectancy),
    wbPopulation: latestByCountry(worldBank.population)
  };

  return countryRows
    .filter(country => country.cca3 && country.name?.common && country.region && country.region !== "Antarctic")
    .map(country => {
      const code = country.cca3;
      const gdp = maps.gdp.get(code);
      const perCapita = maps.gdpPerCapita.get(code);
      const life = maps.lifeExpectancy.get(code);
      const wbPop = maps.wbPopulation.get(code);
      return {
        code,
        name: country.name.common,
        officialName: country.name.official || country.name.common,
        flag: country.flags?.svg || country.flags?.png || "",
        flagAlt: country.flags?.alt || `${country.name.common} flag`,
        population: validNumber(country.population) ? country.population : (wbPop?.value ?? null),
        region: country.region,
        subregion: country.subregion || "Not available",
        capital: country.capital?.[0] || "Not available",
        currencies: country.currencies ? Object.values(country.currencies).map(c => `${c.name}${c.symbol ? ` (${c.symbol})` : ""}`).join(", ") : "Not available",
        gdp: gdp?.value ?? null,
        gdpYear: gdp?.year ?? null,
        gdpPerCapita: perCapita?.value ?? null,
        gdpPerCapitaYear: perCapita?.year ?? null,
        lifeExpectancy: life?.value ?? null,
        lifeExpectancyYear: life?.year ?? null
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function summarizeCountries(countries) {
  const totalPopulation = countries.reduce((sum, c) => sum + (c.population || 0), 0);
  const totalGdp = countries.reduce((sum, c) => sum + (c.gdp || 0), 0);
  const regions = new Set(countries.map(c => c.region));
  return { totalPopulation, totalGdp, regions: regions.size };
}

export function formatCompact(value) {
  if (!Number.isFinite(value)) return "N/A";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value);
}

export function formatCurrency(value) {
  if (!Number.isFinite(value)) return "N/A";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value);
}

export function formatNumber(value) {
  if (!Number.isFinite(value)) return "N/A";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
}
