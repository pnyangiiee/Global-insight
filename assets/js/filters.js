import { formatCompact } from "./data.js";

export function filterCountries(countries, { search = "", region = "all", sort = "name" } = {}) {
  const query = search.trim().toLowerCase();
  const filtered = countries.filter(country => {
    const matchesRegion = region === "all" || country.region === region;
    const matchesQuery = !query || country.name.toLowerCase().includes(query) || country.capital.toLowerCase().includes(query);
    return matchesRegion && matchesQuery;
  });
  if (sort === "population") filtered.sort((a,b)=>(b.population||0)-(a.population||0));
  else if (sort === "gdp") filtered.sort((a,b)=>(b.gdp||0)-(a.gdp||0));
  else filtered.sort((a,b)=>a.name.localeCompare(b.name));
  return filtered;
}

export function renderCountryCards(countries, container, onSelect, limit = 18) {
  container.innerHTML = "";
  if (!countries.length) {
    container.innerHTML = '<div class="loading-card">No countries match your search.</div>';
    return 0;
  }
  countries.slice(0,limit).forEach(country => {
    const card = document.createElement("article");
    card.className = "country-card";
    card.tabIndex = 0;
    card.setAttribute("role","button");
    card.setAttribute("aria-label",`View ${country.name} details`);
    const flag = document.createElement("img");
    flag.className = "country-flag";
    flag.src = country.flag;
    flag.alt = country.flagAlt;
    flag.loading = "lazy";
    const info = document.createElement("div");
    info.className = "country-info";
    const name = document.createElement("strong");
    name.textContent = country.name;
    const detail = document.createElement("small");
    detail.textContent = `${country.capital} · ${country.region}`;
    info.append(name,detail);
    const population = document.createElement("span");
    population.className = "country-pop";
    population.textContent = country.population ? formatCompact(country.population) : "N/A";
    card.append(flag,info,population);
    card.addEventListener("click",()=>onSelect(country));
    card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(country);}});
    container.append(card);
  });
  return Math.min(countries.length,limit);
}
