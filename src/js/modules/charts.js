const SVG_NS = "http://www.w3.org/2000/svg";

export function renderHistoricalChart(containerId, indicator) {
  const container = document.querySelector(`#${containerId}`);

  if (!container) {
    console.error(`Chart container not found: ${containerId}`);
    return;
  }

  const observations = indicator.observations;

  if (!observations || observations.length === 0) {
  container.replaceChildren();

  const message = document.createElement("p");
  message.textContent = "No historical data available.";
  message.classList.add("no-data-message");

  container.appendChild(message);
  return;
}

  // Chart dimensions
  const width = 720;
  const height = 320;

  const margin = {
    top: 20,
    right: 25,
    bottom: 45,
    left: 70
  };

  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;

  // Determine the data range
  const years = observations.map(item => item.year);
  const values = observations.map(item => item.value);

  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);

  let minValue = Math.min(...values);
  let maxValue = Math.max(...values);

  if (minValue === maxValue) {
    minValue -= 1;
    maxValue += 1;
  }

  const valuePadding = (maxValue - minValue) * 0.1;

  minValue -= valuePadding;
  maxValue += valuePadding;

  // Convert data values into SVG coordinates
  function getX(year) {
    if (minYear === maxYear) {
      return margin.left + plotWidth / 2;
    }

    return margin.left +
      ((year - minYear) / (maxYear - minYear)) * plotWidth;
  }

  function getY(value) {
    return margin.top +
      ((maxValue - value) / (maxValue - minValue)) * plotHeight;
  }

  // Create an SVG element
  const svg = document.createElementNS(SVG_NS, "svg");

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label",
    `${indicator.name} historical trend from ${minYear} to ${maxYear}`
  );
  svg.classList.add("historical-chart");

  // Add a title inside the SVG for accessibility
  const title = document.createElementNS(SVG_NS, "title");
  title.textContent = `${indicator.name} historical trend`;
  svg.appendChild(title);

  // Draw horizontal gridlines and vertical-axis labels
  const numberOfTicks = 5;

  for (let i = 0; i <= numberOfTicks; i++) {
    const value = minValue +
      (i / numberOfTicks) * (maxValue - minValue);

    const y = getY(value);

    const gridline = document.createElementNS(SVG_NS, "line");

    gridline.setAttribute("x1", margin.left);
    gridline.setAttribute("x2", width - margin.right);
    gridline.setAttribute("y1", y);
    gridline.setAttribute("y2", y);
    gridline.classList.add("chart-gridline");

    svg.appendChild(gridline);

    const label = document.createElementNS(SVG_NS, "text");

    label.setAttribute("x", margin.left - 10);
    label.setAttribute("y", y + 4);
    label.setAttribute("text-anchor", "end");
    label.classList.add("chart-axis-label");
    label.textContent = value.toFixed(1);

    svg.appendChild(label);
  }

  // Draw the horizontal-axis labels
  const yearLabels = [minYear];

  for (let i = 1; i < numberOfTicks; i++) {
    const year = Math.round(
      minYear + (i / numberOfTicks) * (maxYear - minYear)
    );

    if (year !== yearLabels[yearLabels.length - 1]) {
      yearLabels.push(year);
    }
  }

  if (maxYear !== yearLabels[yearLabels.length - 1]) {
    yearLabels.push(maxYear);
  }

  yearLabels.forEach(year => {
    const label = document.createElementNS(SVG_NS, "text");

    label.setAttribute("x", getX(year));
    label.setAttribute("y", height - 12);
    label.setAttribute("text-anchor", "middle");
    label.classList.add("chart-axis-label");
    label.textContent = year;

    svg.appendChild(label);
  });

  // Draw the historical data line
  const pathData = observations
    .map((item, index) => {
      const command = index === 0 ? "M" : "L";

      return `${command} ${getX(item.year)} ${getY(item.value)}`;
    })
    .join(" ");

  const line = document.createElementNS(SVG_NS, "path");

  line.setAttribute("d", pathData);
  line.classList.add("chart-line");

  svg.appendChild(line);

  // Draw a point for each observation
  observations.forEach(item => {
    const point = document.createElementNS(SVG_NS, "circle");

    point.setAttribute("cx", getX(item.year));
    point.setAttribute("cy", getY(item.value));
    point.setAttribute("r", "2.5");
    point.classList.add("chart-point");

    svg.appendChild(point);
  });

  // Replace the placeholder with the completed SVG chart
  container.replaceChildren(svg);
}