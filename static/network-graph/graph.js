import { setupViewport } from "./setup.js";
import { buildGraphData } from "./graphdata.js";
import { renderGraph, renderLegend, renderHomeLink } from "./render.js";

setupViewport();

d3.json("/api/playlists")
  .then(function (data) {
    const graph = buildGraphData(data.playlists);
    renderGraph(graph.nodes, graph.links);
    renderLegend();
    renderHomeLink();
  })
  .catch(function (error) {
    console.error("Error loading or processing data:", error);
  });