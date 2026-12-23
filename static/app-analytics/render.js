import { createGraph } from "./visualizations/graph.js";
import { createScatterPlot } from "./visualizations/scatterplot.js";
import { createWordCloud } from "./visualizations/wordcloud.js";
import { createBarChart } from "./visualizations/barchart.js";
import { createBarChartTwo } from "./visualizations/simplebarchart.js";
import { createActivityHeatmap } from "./visualizations/heatmap.js";
import { createPieChart } from "./visualizations/piechart.js";
import { createCalendarHeatmap } from "./visualizations/calendarheatmap.js";
import { fillMissingDates } from "../utilities/fillmissingdates.js";

export function renderLogCharts(counts) {
  const filledDateCounts = fillMissingDates(counts.dateCounts);
  const filledGetCounts = fillMissingDates(counts.getCounts);
  const filledYoutuberCounts = fillMissingDates(counts.youtuberCounts);
  const filledUpdateCounts = fillMissingDates(counts.updateCounts);
  const filledDeleteCounts = fillMissingDates(counts.deleteCounts);
  const filledSearchCounts = fillMissingDates(counts.searchCounts);
  const filledAccessedAnalyticsCounts = fillMissingDates(
    counts.accessedAnalyticsCounts,
  );
  const filledAccessedNetworkGraphCounts = fillMissingDates(
    counts.accessedNetworkGraphCounts,
  );

  const filledDailyEventCounts = fillMissingDates(counts.dailyEventCounts);

  createGraph(filledDateCounts, "#graph1", "", "#007bff");
  createGraph(filledGetCounts, "#graph3", "", "#007bff");
  createGraph(filledYoutuberCounts, "#graph4", "", "#007bff");
  createGraph(filledUpdateCounts, "#graph5", "", "#007bff");
  createGraph(filledDeleteCounts, "#graph6", "", "#007bff");
  createGraph(filledSearchCounts, "#graph7", "", "#007bff");
  createGraph(filledAccessedAnalyticsCounts, "#graph8", "", "#007bff");
  createGraph(filledAccessedNetworkGraphCounts, "#graph9", "", "#007bff");
  createScatterPlot(
    counts.updateCounts,
    counts.deleteCounts,
    "#scatterPlot",
    "",
    "#007bff",
    "#eb6834",
    "Updates",
    "Deletions",
  );
  createWordCloud(counts.searchQueries, "#wordCloud");
  createBarChart(counts.hourCounts, "#hourlyActions", "", "#007bff");
  createBarChartTwo(counts.dayCounts, "#weeklyActions", "", "#007bff");
  createActivityHeatmap(counts.hourlyData, "#activityHeatmap");
  createPieChart(counts.requestCounts, "#requestPieChart", "");

  createCalendarHeatmap(filledDailyEventCounts, "#calendarHeatmap");
}