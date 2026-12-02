const WB_BASE = "https://api.worldbank.org/v2";
const COUNTRIES_URL = "https://countries.dev/countries?fields=name,alpha3Code,population,region,subregion,capital,flags,currencies";

async function fetchJson(url, label) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}`);
  return response.json();
}

export async function fetchCountries() {
  const rows = await fetchJson(COUNTRIES_URL, "countries.dev");

  if (!Array.isArray(rows)) {
    throw new Error("Unexpected countries.dev response.");
  }

  // Normalize countries.dev fields to the structure used by data.js.
  return rows.map(country => ({
    cca3: country.alpha3Code,
    name: {
      common: country.name,
      official: country.name
    },
    population: country.population,
    region: country.region,
    subregion: country.subregion,
    capital: country.capital ? [country.capital] : [],
    flags: {
      svg: country.flags?.svg || "",
      png: country.flags?.png || ""
    },
    currencies: Array.isArray(country.currencies)
      ? Object.fromEntries(country.currencies.map(currency => [
          currency.code || currency.name,
          { name: currency.name, symbol: currency.symbol || "" }
        ]))
      : {}
  }));
}

export async function fetchIndicator(indicatorCode) {
  const url = `${WB_BASE}/country/all/indicator/${indicatorCode}?format=json&mrnev=1&per_page=300`;
  const payload = await fetchJson(url, `World Bank ${indicatorCode}`);
  if (!Array.isArray(payload) || !Array.isArray(payload[1])) {
    throw new Error(`Unexpected World Bank response for ${indicatorCode}`);
  }
  return payload[1];
}

export async function fetchWorldBankData() {
  const codes = {
    gdp: "NY.GDP.MKTP.CD",
    gdpPerCapita: "NY.GDP.PCAP.CD",
    lifeExpectancy: "SP.DYN.LE00.IN",
    population: "SP.POP.TOTL"
  };
  const entries = await Promise.all(
    Object.entries(codes).map(async ([key, code]) => [key, await fetchIndicator(code)])
  );
  return Object.fromEntries(entries);
}
