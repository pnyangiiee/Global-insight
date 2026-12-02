import { fetchCountries, fetchWorldBankData } from "./api.js";
import { combineCountryData, summarizeCountries, formatCompact, formatCurrency, formatNumber } from "./data.js";
import { renderCharts } from "./charts.js";
import { filterCountries, renderCountryCards } from "./filters.js";

const $ = selector => document.querySelector(selector);
let allCountries = [];
let visibleCountries = [];
let showing = 18;

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(()=>toast.classList.remove("show"),2600);
}

function setConnection(ok, message) {
  $("#statusDot").classList.toggle("error",!ok);
  $("#connectionLabel").textContent = message;
}

function setStat(id,value) {
  const element = document.getElementById(id);
  element.textContent = value;
  element.classList.remove("skeleton-text");
}

function updateStats(countries) {
  const summary = summarizeCountries(countries);
  setStat("totalCountries",formatNumber(countries.length));
  setStat("globalGdp",formatCurrency(summary.totalGdp));
  setStat("globalPopulation",formatCompact(summary.totalPopulation));
  setStat("regionCount",formatNumber(summary.regions));
}

function updateDirectory() {
  visibleCountries = filterCountries(allCountries,{
    search:$("#countrySearch").value,
    region:$("#regionFilter").value,
    sort:$("#sortFilter").value
  });
  $("#countryCountLabel").textContent = `${visibleCountries.length} matching countries`;
  const shown = renderCountryCards(visibleCountries,$("#countryGrid"),openCountry,showing);
  $("#loadMore").classList.toggle("hidden",shown>=visibleCountries.length);
}

function openCountry(country) {
  $("#modalContent").innerHTML = "";
  const hero = document.createElement("div");
  hero.className = "modal-hero";
  const img = document.createElement("img");
  img.src = country.flag;
  img.alt = country.flagAlt;
  const titleWrap = document.createElement("div");
  const title = document.createElement("h2");
  title.id = "modalTitle";
  title.textContent = country.name;
  const subtitle = document.createElement("p");
  subtitle.textContent = `${country.officialName} · ${country.code}`;
  titleWrap.append(title,subtitle);
  hero.append(img,titleWrap);
  const grid = document.createElement("div");
  grid.className = "detail-grid";
  const details = [
    ["Capital",country.capital],["Region",country.region],["Subregion",country.subregion],
    ["Population",country.population?formatNumber(country.population):"N/A"],
    ["GDP",formatCurrency(country.gdp)],["GDP year",country.gdpYear||"N/A"],
    ["GDP per capita",formatCurrency(country.gdpPerCapita)],["Life expectancy",country.lifeExpectancy?`${country.lifeExpectancy.toFixed(1)} years`:"N/A"],
    ["Currency",country.currencies]
  ];
  details.forEach(([label,value])=>{
    const item=document.createElement("div");item.className="detail-item";
    const small=document.createElement("small");small.textContent=label;
    const strong=document.createElement("strong");strong.textContent=value;
    item.append(small,strong);grid.append(item);
  });
  $("#modalContent").append(hero,grid);
  $("#countryModal").classList.remove("hidden");
}

function closeModal() { $("#countryModal").classList.add("hidden"); }

function populateComparisonSelects() {
  const sorted = [...allCountries].sort((a,b)=>a.name.localeCompare(b.name));
  ["#countryA","#countryB"].forEach(selector=>{
    const select=$(selector);
    select.innerHTML='<option value="">Choose a country</option>';
    sorted.forEach(country=>{
      const option=document.createElement("option");
      option.value=country.code;option.textContent=country.name;select.append(option);
    });
  });
}

function compareCountries() {
  const a=allCountries.find(c=>c.code===$("#countryA").value);
  const b=allCountries.find(c=>c.code===$("#countryB").value);
  if(!a||!b){showToast("Please select two countries.");return;}
  if(a.code===b.code){showToast("Choose two different countries.");return;}
  const rows=[
    ["Population",a.population?formatNumber(a.population):"N/A",b.population?formatNumber(b.population):"N/A"],
    ["GDP",formatCurrency(a.gdp),formatCurrency(b.gdp)],
    ["GDP per capita",formatCurrency(a.gdpPerCapita),formatCurrency(b.gdpPerCapita)],
    ["Life expectancy",a.lifeExpectancy?`${a.lifeExpectancy.toFixed(1)} years`:"N/A",b.lifeExpectancy?`${b.lifeExpectancy.toFixed(1)} years`:"N/A"],
    ["Region",a.region,b.region],
    ["Capital",a.capital,b.capital]
  ];
  const table=document.createElement("table");table.className="comparison-table";
  const thead=document.createElement("thead"),headRow=document.createElement("tr");
  ["Indicator",a.name,b.name].forEach(t=>{const th=document.createElement("th");th.textContent=t;headRow.append(th);});
  thead.append(headRow);table.append(thead);
  const tbody=document.createElement("tbody");
  rows.forEach(row=>{const tr=document.createElement("tr");row.forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td);});tbody.append(tr);});
  table.append(tbody);
  $("#comparisonResult").replaceChildren(table);
}

function setupEvents() {
  ["#countrySearch","#regionFilter","#sortFilter"].forEach(selector=>{
    $(selector).addEventListener(selector==="#countrySearch"?"input":"change",()=>{showing=18;updateDirectory();});
  });
  $("#loadMore").addEventListener("click",()=>{showing+=18;updateDirectory();});
  $("#compareButton").addEventListener("click",compareCountries);
  $("#modalClose").addEventListener("click",closeModal);
  $("#countryModal").addEventListener("click",e=>{if(e.target.matches("[data-close-modal]"))closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
  $("#themeToggle").addEventListener("click",()=>{
    const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
    document.documentElement.dataset.theme=next;
    localStorage.setItem("globe-theme",next);
    updateThemeButton();
    if(allCountries.length)renderCharts(allCountries);
  });
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  document.querySelectorAll(".side-nav .nav-link").forEach(link=>link.addEventListener("click",()=>{
    document.querySelectorAll(".side-nav .nav-link").forEach(item=>item.classList.remove("active"));
    link.classList.add("active");$("#sidebar").classList.remove("open");
  }));
}

function updateThemeButton() {
  const dark=document.documentElement.dataset.theme==="dark";
  $("#themeIcon").textContent=dark?"☼":"☾";
  $("#themeText").textContent=dark?"Light appearance":"Dark appearance";
}

async function initialize() {
  const savedTheme=localStorage.getItem("globe-theme");
  if(savedTheme==="light"||savedTheme==="dark")document.documentElement.dataset.theme=savedTheme;
  updateThemeButton();
  setupEvents();
  try {
    const [countryRows,worldBank]=await Promise.all([fetchCountries(),fetchWorldBankData()]);
    if(!Array.isArray(countryRows))throw new Error("REST Countries returned an unexpected response.");
    allCountries=combineCountryData(countryRows,worldBank);
    if(!allCountries.length)throw new Error("No country records could be combined.");
    updateStats(allCountries);
    renderCharts(allCountries);
    updateDirectory();
    populateComparisonSelects();
    const years=allCountries.map(c=>Number(c.gdpYear)).filter(Number.isFinite);
    const newest=years.length?Math.max(...years):null;
    $("#lastUpdated").textContent=newest?`Latest GDP year: ${newest}`:"Data loaded";
    setConnection(true,"APIs connected");
    $("#notice").classList.add("hidden");
  } catch(error) {
    console.error(error);
    setConnection(false,"Connection issue");
    $("#notice").textContent=`Some data could not be loaded: ${error.message}. Check your internet connection or API availability, then refresh the page.`;
    $("#notice").classList.remove("hidden");
    $("#countryGrid").innerHTML='<div class="loading-card">Unable to load country data. Please refresh and try again.</div>';
    $("#lastUpdated").textContent="Data unavailable";
    showToast("Could not load dashboard data.");
  }
}

initialize();
