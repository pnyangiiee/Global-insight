let chartInstances = {};

function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    text: styles.getPropertyValue("--muted").trim() || "#9299ad",
    grid: styles.getPropertyValue("--border").trim() || "#2b3043",
    accent: styles.getPropertyValue("--accent").trim() || "#9b7bff"
  };
}

function destroyCharts() {
  Object.values(chartInstances).forEach(chart => chart?.destroy());
  chartInstances = {};
}

export function renderCharts(countries) {
  if (!window.Chart) return;
  destroyCharts();
  const colors = getThemeColors();
  const topGdp = countries.filter(c => c.gdp !== null).sort((a,b) => b.gdp-a.gdp).slice(0,10);
  const topPerCapita = countries.filter(c => c.gdpPerCapita !== null).sort((a,b) => b.gdpPerCapita-a.gdpPerCapita).slice(0,10);

  const commonScales = {
    x: { ticks: { color: colors.text, font: { size: 10 } }, grid: { color: colors.grid } },
    y: { ticks: { color: colors.text, font: { size: 10 } }, grid: { color: colors.grid } }
  };

  if (topGdp.length) {
    chartInstances.gdp = new Chart(document.getElementById("gdpChart"), {
      type: "bar",
      data: { labels: topGdp.map(c=>c.name), datasets: [{ data: topGdp.map(c=>c.gdp), backgroundColor: topGdp.map((_,i)=>`hsla(${260-i*8},75%,${68-i*2}%,.82)`), borderRadius: 6, borderSkipped: false }] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display:false }, tooltip: { callbacks: { label: ctx => ` GDP: ${new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",notation:"compact",maximumFractionDigits:2}).format(ctx.raw)}` } } }, scales: { x: { ...commonScales.x, ticks: { ...commonScales.x.ticks, callback: v => "$"+new Intl.NumberFormat("en-US",{notation:"compact"}).format(v) } }, y: commonScales.y } }
    });
  } else document.getElementById("gdpEmpty").classList.remove("hidden");

  const regionTotals = new Map();
  countries.forEach(c => { if (c.population) regionTotals.set(c.region,(regionTotals.get(c.region)||0)+c.population); });
  const regionEntries = [...regionTotals.entries()].sort((a,b)=>b[1]-a[1]);
  chartInstances.region = new Chart(document.getElementById("regionChart"), {
    type: "doughnut",
    data: { labels: regionEntries.map(x=>x[0]), datasets: [{ data: regionEntries.map(x=>x[1]), backgroundColor:["#9b7bff","#5da9ff","#4ed3a0","#ffb86b","#f078a8"], borderColor:getComputedStyle(document.documentElement).getPropertyValue("--surface").trim(), borderWidth:4, hoverOffset:7 }] },
    options: { responsive:true, maintainAspectRatio:false, cutout:"68%", plugins:{ legend:{position:"bottom",labels:{color:colors.text,usePointStyle:true,pointStyle:"circle",padding:15,font:{size:10}}}, tooltip:{callbacks:{label:ctx=>` ${ctx.label}: ${new Intl.NumberFormat("en-US",{notation:"compact"}).format(ctx.raw)}`}} } }
  });

  chartInstances.perCapita = new Chart(document.getElementById("perCapitaChart"), {
    type:"bar",
    data:{labels:topPerCapita.map(c=>c.name),datasets:[{label:"GDP per capita",data:topPerCapita.map(c=>c.gdpPerCapita),backgroundColor:"#5da9ffcc",borderRadius:6,borderSkipped:false}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>` ${new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(ctx.raw)} per person`}}},scales:{x:commonScales.x,y:{...commonScales.y,ticks:{...commonScales.y.ticks,callback:v=>"$"+new Intl.NumberFormat("en-US",{notation:"compact"}).format(v)}}}}
  });
}
