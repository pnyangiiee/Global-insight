# GLOBE INSIGHT
### Global Country & Economy Dashboard

GLOBE INSIGHT is a responsive dashboard that combines country metadata with economic indicators. It uses vanilla HTML, CSS, and JavaScript, with Chart.js for data visualization.

## Features
- Dark and light themes
- Sidebar navigation and responsive mobile layout
- Global country, GDP, population, and region summary cards
- Three interactive charts
- Search by country or capital
- Filter by region and sort by population or GDP
- Country detail modal
- Side-by-side country comparison
- Loading placeholders and API error messages

## APIs used

### 1. countries.dev API
Provides country names, ISO alpha-3 codes, flags, population, region, subregion, capital, and currencies.

Example request:
```text
https://restcountries.com/v3.1/all?fields=name,cca3,population,region,subregion,capital,flags,currencies
```

Documentation: https://restcountries.com/

**Compatibility note:** This project uses the widely used public v3.1 endpoint. REST Countries' newer documentation describes a v5 API with account authentication. If the legacy v3.1 endpoint is unavailable in your environment, check the current API documentation and update `REST_COUNTRIES_URL` and the response mapping in `assets/js/api.js` / `assets/js/data.js`.

### 2. World Bank Indicators API (V2)
Provides GDP, GDP per capita, life expectancy, and population indicators.

Example GDP request:
```text
https://api.worldbank.org/v2/country/all/indicator/NY.GDP.MKTP.CD?format=json&mrnev=1&per_page=300
```

Indicators used:
| Indicator | Code | Meaning |
|---|---|---|
| GDP | `NY.GDP.MKTP.CD` | GDP (current US$) |
| GDP per capita | `NY.GDP.PCAP.CD` | GDP per capita (current US$) |
| Life expectancy | `SP.DYN.LE00.IN` | Life expectancy at birth, total (years) |
| Population | `SP.POP.TOTL` | Population, total |

Documentation:
- https://datahelpdesk.worldbank.org/knowledgebase/articles/889392
- https://datahelpdesk.worldbank.org/knowledgebase/articles/898581

No World Bank API key is required.

## Charts and reasons
1. **Largest economies — horizontal bar chart.** A horizontal bar chart makes country names readable and makes GDP magnitude comparisons straightforward.
2. **Population by region — doughnut chart.** A doughnut chart shows each region's share of the total population, making part-to-whole relationships easy to understand.
3. **GDP per capita — vertical bar chart.** A bar chart compares economic output per person across countries. This is different from total GDP and provides context about average output per person.

## Data processing
1. Fetch country metadata from countries.dev.
2. Fetch each World Bank indicator.
3. Select the latest non-null observation returned for each country.
4. Match datasets using the ISO alpha-3 country code (`cca3` from REST Countries and `countryiso3code` from World Bank).
5. Exclude non-country regional aggregates by retaining only records that match country metadata.
6. Render summary cards, charts, country directory, and comparisons.

**Important interpretation:** World Bank indicators may refer to different latest available years. The dashboard shows the GDP observation year in country details and reports the newest GDP year in the status area. The combined GDP card sums the latest available GDP observation for each matched country; it is not a single-year global GDP total.

## Run locally
This is a static frontend project. You do not need PHP, Node.js, or a database.

1. Download or clone this repository.
2. Open the project folder in Visual Studio Code.
3. Start `index.html` using the VS Code Live Server extension, or use another static local web server.
4. Keep an internet connection enabled because the APIs, Chart.js CDN, and Google Fonts are loaded online.

Opening with Live Server is recommended rather than using `file://`.

## Deploy to Vercel
1. Push the project to a public GitHub repository.
2. Sign in to https://vercel.com/.
3. Select **Add New → Project**.
4. Import the GitHub repository.
5. Choose **Other** as the framework preset if prompted.
6. Leave build command and output directory empty/default for a static site.
7. Deploy and test the generated URL on desktop and phone.

## Project structure
```text
globe-insight/
├── index.html
├── README.md
├── .gitignore
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── api.js
│       ├── app.js
│       ├── charts.js
│       ├── data.js
│       └── filters.js
└── report/
    └── lab-report.md
```

## Limitations
- The dashboard depends on third-party API availability and internet access.
- Some countries may not have a reported value for every World Bank indicator.
- Latest indicator years can differ by country and indicator.
- Population figures from REST Countries and World Bank may differ because of source and update timing.
- No data is stored permanently; refreshes request data again.

## License
Created for educational and lab-work purposes. Data belongs to the respective API providers.

## Live link
https://global-insight-xi.vercel.app/