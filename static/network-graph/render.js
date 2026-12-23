import { state } from "./state.js";
import {
  dragstarted,
  dragged,
  dragended,
  mouseOver,
  mouseOut,
  ticked,
} from "./interactions.js";

export function renderGraph(nodes, links) {
  state.nodes = nodes;
  state.links = links;

  state.link = state.container
    .append("g")
    .attr("class", "links")
    .selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("stroke-width", 2);

  state.node = state.container
    .append("g")
    .attr("class", "nodes")
    .selectAll("circle")
    .data(nodes)
    .enter()
    .append("circle")
    .attr("r", 10)
    .attr("fill", (d) => (d.type === "game" ? "#007bff" : "#eb6834"))
    .call(
      d3
        .drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended),
    )
    .on("mouseover", mouseOver)
    .on("mouseout", mouseOut);

  state.label = state.container
    .append("g")
    .attr("class", "labels")
    .selectAll("text")
    .data(nodes)
    .enter()
    .append("text")
    .attr("class", "label")
    .text((d) => d.id);

  state.simulation.nodes(nodes).on("tick", ticked);
  state.simulation.force("link").links(links);
}

export function renderLegend() {
  const legendData = [
    { label: "Video Game", color: "#007bff" },
    { label: "YouTuber", color: "#eb6834" },
  ];

  const legend = state.svg
    .append("g")
    .attr("class", "legend")
    .attr("transform", `translate(${state.width - 180}, 30)`);

  legend
    .append("rect")
    .attr("x", -12)
    .attr("y", -12)
    .attr("width", 150)
    .attr("height", 58)
    .attr("rx", 8)
    .attr("fill", "#fafafa")
    .attr("stroke", "#ececec")
    .attr("stroke-width", 1);

  legend
    .selectAll("circle")
    .data(legendData)
    .enter()
    .append("circle")
    .attr("cx", 6)
    .attr("cy", (d, i) => i * 22 + 5)
    .attr("r", 5)
    .attr("fill", (d) => d.color);

  legend
    .selectAll("text")
    .data(legendData)
    .enter()
    .append("text")
    .attr("x", 20)
    .attr("y", (d, i) => i * 22 + 9)
    .text((d) => d.label);
}

export function renderHomeLink() {
  d3.select("body")
    .append("a")
    .attr("href", "/")
    .attr("id", "homeLink")
    .text("Home");
}