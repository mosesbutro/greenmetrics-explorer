export function displayIndicators(indicators) {
  const container = document.querySelector("#indicators-container");
  const loadingMessage = document.querySelector("#loading-message");

  loadingMessage.remove();

  indicators.forEach(indicator => {
    const card = document.createElement("article");
    card.classList.add("indicator-card");

    card.innerHTML = `
      <h3>${indicator.name}</h3>
      <p>${indicator.description}</p>
      <div class="indicator-value">
        <span>${indicator.latestObservation.value.toFixed(2)}</span>
        <small>${indicator.unit}</small>
      </div>
      <p>
        <strong>Reporting year:</strong>
        ${indicator.latestObservation.year}
      </p>
      <p>
        <strong>Historical coverage:</strong>
        ${indicator.earliestYear} to ${indicator.latestYear}
      </p>
      <p>
        <strong>Data source:</strong>
        <a
          href="${indicator.sourceUrl}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${indicator.source}
        </a>
      </p>
    `;

    container.appendChild(card);
  });
}