import { state } from "./state.js";

export function setupViewport() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;

  state.svg = d3
    .select("#graph")
    .append("svg")
    .attr("width", state.width)
    .attr("height", state.height)
    .call(
      d3.zoom().on("zoom", function (event) {
        state.container.attr("transform", event.transform);
      }),
    );

  state.container = state.svg.append("g");

  state.tooltip = d3
    .select("body")
    .append("div")
    .attr("class", "tooltip")
    .style("opacity", 0)
    .style("position", "absolute");

  state.simulation = d3
    .forceSimulation()
    .force(
      "link",
      d3
        .forceLink()
        .id((d) => d.id)
        .distance(100),
    )
    .force("charge", d3.forceManyBody().strength(-400))
    .force("center", d3.forceCenter(state.width / 2, state.height / 2));
}