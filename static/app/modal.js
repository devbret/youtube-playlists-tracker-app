import { fillMissingDates } from "../utilities/fillmissingdates.js";

export function openLogModal(game, chartData) {
  let modal = document.getElementById("logModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "logModal";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.zIndex = "100000000";
    document.body.appendChild(modal);
  }
  modal.innerHTML = "";
  const modalContent = document.createElement("div");
  modalContent.style.backgroundColor = "#fff";
  modalContent.style.padding = "20px";
  modalContent.style.width = "80%";
  modalContent.style.width = "900px";
  modalContent.style.position = "relative";

  const closeButton = document.createElement("button");
  closeButton.textContent = "Close";
  closeButton.style.position = "absolute";
  closeButton.style.top = "10px";
  closeButton.style.right = "10px";
  closeButton.classList.add("close-button");
  closeButton.onclick = () => (modal.style.display = "none");
  modalContent.appendChild(closeButton);

  const title = document.createElement("h2");
  title.textContent = `Activity For "${game}"`;
  modalContent.appendChild(title);

  const chartContainer = document.createElement("div");
  chartContainer.id = "d3Chart";
  modalContent.appendChild(chartContainer);

  modal.appendChild(modalContent);
  modal.style.display = "flex";

  renderLineGraph(chartData, "#d3Chart");
}

export function renderLineGraph(data, selector) {
  const container = d3.select(selector).html("");

  if (data.length === 0) {
    container
      .append("p")
      .attr("class", "status-message")
      .text("No activity recorded for this game yet.");
    return;
  }

  const counts = {};
  data.forEach((d) => {
    counts[d.date] = d.count;
  });

  const filledCounts = fillMissingDates(counts);

  const lineData = Object.keys(filledCounts)
    .map((date) => ({ date: new Date(date), count: filledCounts[date] }))
    .sort((a, b) => a.date - b.date);

  const margin = { top: 20, right: 20, bottom: 30, left: 40 },
    width = 870 - margin.left - margin.right,
    height = 300 - margin.top - margin.bottom;

  const svg = container
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  let xDomain = d3.extent(lineData, (d) => d.date);
  if (xDomain[0].getTime() === xDomain[1].getTime()) {
    xDomain = [
      d3.timeDay.offset(xDomain[0], -1),
      d3.timeDay.offset(xDomain[1], 1),
    ];
  }

  const x = d3.scaleTime().domain(xDomain).range([0, width]);

  const y = d3
    .scaleLinear()
    .domain([0, d3.max(lineData, (d) => d.count)])
    .nice()
    .range([height, 0]);

  svg
    .append("g")
    .attr("transform", `translate(0, ${height})`)
    .call(d3.axisBottom(x));

  svg
    .append("g")
    .call(
      d3
        .axisLeft(y)
        .tickValues(y.ticks().filter(Number.isInteger))
        .tickFormat(d3.format("d")),
    );

  const line = d3
    .line()
    .x((d) => x(d.date))
    .y((d) => y(d.count))
    .curve(d3.curveMonotoneX);

  svg
    .append("path")
    .datum(lineData)
    .attr("fill", "none")
    .attr("stroke", "steelblue")
    .attr("stroke-width", 2)
    .attr("d", line);

  svg
    .selectAll("circle")
    .data(lineData)
    .enter()
    .append("circle")
    .attr("r", 3)
    .attr("cx", (d) => x(d.date))
    .attr("cy", (d) => y(d.count))
    .attr("fill", "steelblue");
}