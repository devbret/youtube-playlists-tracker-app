import { state } from "./state.js";

export function mouseOver(event, d) {
  let youTuberPlaylists = 0;
  let videoGamePlaylists = 0;

  for (let u = 0; u < state.links.length; u += 1) {
    if (d.id == state.links[u].target.id) {
      youTuberPlaylists += 1;
    } else if (d.id == state.links[u].source.id) {
      videoGamePlaylists += 1;
    }
  }

  state.tooltip.transition().duration(300).style("opacity", 1);

  if (d.type === "youtuber") {
    state.tooltip
      .html(d.id + " (" + youTuberPlaylists + " Video Games)")
      .style("left", event.pageX + 5 + "px")
      .style("top", event.pageY - 28 + "px");
  } else if (d.type === "game") {
    state.tooltip
      .html(d.id + " (" + videoGamePlaylists + " YouTubers)")
      .style("left", event.pageX + 5 + "px")
      .style("top", event.pageY - 28 + "px");
  }

  state.node.classed("dimmed", true);
  state.label.classed("dimmed", true);
  state.link.classed("dimmed", true);
  state.node
    .filter(
      (n) =>
        n === d ||
        state.links.some(
          (l) =>
            (l.source === d && l.target === n) ||
            (l.target === d && l.source === n),
        ),
    )
    .classed("dimmed", false)
    .classed("highlight", true);
  state.label
    .filter(
      (n) =>
        n === d ||
        state.links.some(
          (l) =>
            (l.source === d && l.target === n) ||
            (l.target === d && l.source === n),
        ),
    )
    .classed("dimmed", false);
  state.link
    .filter((l) => l.source === d || l.target === d)
    .classed("dimmed", false)
    .classed("highlight", true);
}

export function mouseOut() {
  state.tooltip.transition().duration(300).style("opacity", 0);
  state.node.classed("dimmed", false).classed("highlight", false);
  state.label.classed("dimmed", false).classed("highlight", false);
  state.link.classed("dimmed", false).classed("highlight", false);
}

export function ticked() {
  state.link
    .attr("x1", (d) => d.source.x)
    .attr("y1", (d) => d.source.y)
    .attr("x2", (d) => d.target.x)
    .attr("y2", (d) => d.target.y);
  state.node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);
  state.label.attr("x", (d) => d.x + 12).attr("y", (d) => d.y + 3);
}

export function dragstarted(event, d) {
  if (!event.active) state.simulation.alphaTarget(0.3).restart();
  d.fx = d.x;
  d.fy = d.y;
}

export function dragged(event, d) {
  d.fx = event.x;
  d.fy = event.y;
}

export function dragended(event, d) {
  if (!event.active) state.simulation.alphaTarget(0);
  d.fx = null;
  d.fy = null;
}