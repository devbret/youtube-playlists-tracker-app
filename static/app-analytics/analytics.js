import { createHorizontalBarChart } from "./visualizations/horizontalbarchart.js";
import { aggregateLogRows } from "./aggregate.js";
import { countYoutuberPlaylists } from "./youtubercounts.js";
import { renderLogCharts } from "./render.js";

document.addEventListener("DOMContentLoaded", async function () {
  await d3
    .csv("/data/app_log.csv")
    .then(function (rows) {
      renderLogCharts(aggregateLogRows(rows));
    })
    .catch(function (error) {
      console.error("Error fetching or parsing data:", error);
    });

  await d3
    .json("/api/playlists")
    .then(function (data) {
      createHorizontalBarChart(countYoutuberPlaylists(data.playlists));
    })
    .catch(function (error) {
      console.error("Error loading or processing data:", error);
    });
});