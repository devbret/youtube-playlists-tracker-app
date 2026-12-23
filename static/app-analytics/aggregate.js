export function aggregateLogRows(rows) {
  const dateCounts = {};
  const getCounts = {};
  const youtuberCounts = {};
  const updateCounts = {};
  const deleteCounts = {};
  const searchCounts = {};
  const searchQueries = {};
  const accessedAnalyticsCounts = {};
  const accessedNetworkGraphCounts = {};
  const hourCounts = {};
  const hourlyData = {};
  const dayCounts = {
    Monday: 0,
    Tuesday: 0,
    Wednesday: 0,
    Thursday: 0,
    Friday: 0,
    Saturday: 0,
    Sunday: 0,
  };
  const requestCounts = { GET: 0, POST: 0, PUT: 0, DELETE: 0 };

  const dailyEventCounts = {};

  rows.forEach((row) => {
    const { Timestamp, Time, Message } = row;

    const dateStr = (Timestamp || "").trim();
    if (dateStr) {
      if (!dailyEventCounts[dateStr]) dailyEventCounts[dateStr] = 0;
      dailyEventCounts[dateStr]++;
    }

    if (Timestamp && Time) {
      const date = new Date(`${Timestamp}T00:00:00`);
      const dayOfWeek = date.toLocaleString("en-us", { weekday: "long" });
      const hour = Time.split(":")[0];
      const key = `${dayOfWeek}-${hour}`;

      if (!hourlyData[key]) {
        hourlyData[key] = 0;
      }
      hourlyData[key]++;
    }

    if (Timestamp) {
      const date = new Date(`${Timestamp.split(",")[0]}T00:00:00`);
      const dayOfWeek = date.getDay();

      switch (dayOfWeek) {
        case 0:
          dayCounts.Sunday++;
          break;
        case 1:
          dayCounts.Monday++;
          break;
        case 2:
          dayCounts.Tuesday++;
          break;
        case 3:
          dayCounts.Wednesday++;
          break;
        case 4:
          dayCounts.Thursday++;
          break;
        case 5:
          dayCounts.Friday++;
          break;
        case 6:
          dayCounts.Saturday++;
          break;
      }
    }

    if (Time && Message) {
      const hour = Time.split(":")[0];

      if (!hourCounts[hour]) {
        hourCounts[hour] = 0;
      }
      hourCounts[hour]++;

      const date = Timestamp?.split(",")[0];

      if (Message.includes("Added new playlist")) {
        if (!dateCounts[date]) {
          dateCounts[date] = 0;
        }
        dateCounts[date]++;

        const youtuber = Message.split(" by ")[1];
        if (!youtuberCounts[date]) {
          youtuberCounts[date] = new Set();
        }
        youtuberCounts[date].add(youtuber);
      }

      if (Message.includes("GET request to /api/playlists")) {
        if (!getCounts[date]) {
          getCounts[date] = 0;
        }
        getCounts[date]++;
      }

      if (Message.includes("Updated playlist")) {
        if (!updateCounts[date]) {
          updateCounts[date] = 0;
        }
        updateCounts[date]++;
      }

      if (Message.includes("Deleted playlist")) {
        if (!deleteCounts[date]) {
          deleteCounts[date] = 0;
        }
        deleteCounts[date]++;
      }

      if (Message.includes("Search term used:")) {
        if (!searchCounts[date]) {
          searchCounts[date] = 0;
        }
        searchCounts[date]++;

        const searchTermIndicator = "Search term used: ";
        const startIndex =
          Message.indexOf(searchTermIndicator) + searchTermIndicator.length;
        const searchTerm = Message.substring(startIndex).trim();

        if (searchTerm !== "") {
          if (!searchQueries[searchTerm]) {
            searchQueries[searchTerm] = 1;
          } else {
            searchQueries[searchTerm] += 1;
          }
        }
      }

      if (Message.includes("Accessed analytics page.")) {
        if (!accessedAnalyticsCounts[date]) {
          accessedAnalyticsCounts[date] = 0;
        }
        accessedAnalyticsCounts[date]++;
      }

      if (Message.includes("Accessed network graph page.")) {
        if (!accessedNetworkGraphCounts[date]) {
          accessedNetworkGraphCounts[date] = 0;
        }
        accessedNetworkGraphCounts[date]++;
      }
    }

    if (Message) {
      if (Message.includes("Incoming request: GET")) {
        requestCounts.GET++;
      }
      if (Message.includes("Incoming request: POST")) {
        requestCounts.POST++;
      }
      if (Message.includes("Incoming request: PUT")) {
        requestCounts.PUT++;
      }
      if (Message.includes("Incoming request: DELETE")) {
        requestCounts.DELETE++;
      }
    }
  });

  return {
    dateCounts,
    getCounts,
    youtuberCounts,
    updateCounts,
    deleteCounts,
    searchCounts,
    searchQueries,
    accessedAnalyticsCounts,
    accessedNetworkGraphCounts,
    hourCounts,
    hourlyData,
    dayCounts,
    requestCounts,
    dailyEventCounts,
  };
}