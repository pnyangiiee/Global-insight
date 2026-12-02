# Lab 1 — Two-API Dashboard Report
## Project: GLOBE INSIGHT — Global Country & Economy Dashboard

> Complete the bracketed items after implementation, testing, and deployment. Add your own screenshots and measured findings; do not invent test results.

## 1. Project overview
GLOBE INSIGHT is a responsive country and economy dashboard. It combines countries.dev metadata with World Bank economic indicators to let users explore country information and compare selected countries.

## 2. APIs and example requests

### countries.dev
Purpose: country names, ISO alpha-3 codes, flags, population, region, subregion, capital, and currencies. No API key is required.

Example:
```text
https://countries.dev/countries?fields=name,alpha3Code,population,region,subregion,capital,flags,currencies
```

### World Bank Indicators API
Purpose: GDP, GDP per capita, life expectancy, and population.

Example:
```text
https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?format=json&mrnev=1&per_page=300
```

## 3. Chart plan and rationale

| Chart | Type | Data | Why this chart? |
|---|---|---|---|
| Largest economies | Horizontal bar | World Bank GDP | Country labels remain readable and values are easy to compare. |
| Population by region | Doughnut | countries.dev population | Shows each region's share of total represented population. |
| GDP per capita | Vertical bar | World Bank GDP per capita | Compares economic output per person across countries. |

## 4. Data transformation
- Fetch the country dataset and World Bank indicator datasets.
- Keep the latest non-null World Bank observation for each country.
- Join records by ISO alpha-3 country code.
- Remove World Bank aggregate rows that do not match a country record.
- Calculate the combined displayed GDP and population totals.
- Group population values by region for the doughnut chart.
- Sort GDP and GDP-per-capita observations to select chart leaders.

## 5. Interactivity implemented
- Dark/light theme toggle
- Sidebar navigation
- Country search by name or capital
- Region filter
- Sort by name, population, or GDP
- Country detail modal
- Load-more country cards
- Two-country comparison

## 6. Testing evidence
Fill this table with your actual results.

| Test | Expected behavior | Actual result |
|---|---|---|
| Load dashboard | Summary cards and charts appear | [Fill in] |
| API unavailable | Error notice is displayed | [Fill in] |
| Search country | Matching country cards remain | [Fill in] |
| Filter region | Only selected region appears | [Fill in] |
| Theme switch | Colors change without losing data | [Fill in] |
| Compare countries | Selected countries' indicators appear | [Fill in] |
| Mobile view | Layout fits a phone screen | [Fill in] |

## 7. Findings
[After reviewing the live charts, write 3–5 findings supported by the values and years displayed in your dashboard. Mention that World Bank latest available years may differ.]

## 8. Screenshots
Insert screenshots of:
1. Full dashboard overview
2. Three charts
3. Country search/filter
4. Country detail modal
5. Country comparison
6. Mobile layout

## 9. Deployment
- GitHub repository: [Paste public repository URL]
- Vercel live link: [Paste deployed URL]
- Video demonstration: [Paste video link]

## 10. Reflection
[Explain what you learned about fetching data from two APIs, joining datasets using ISO country codes, transforming data for charts, handling missing values, and deploying a static web application.]
