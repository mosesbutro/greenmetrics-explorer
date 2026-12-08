export function displayIndicators(indicators) {
  const container = document.querySelector("#indicators-container");
  const loadingMessage = document.querySelector("#loading-message");

  if (loadingMessage) {
    loadingMessage.remove();
  }

  container.querySelectorAll(".indicator-card").forEach(card => {
    card.remove();
  });

  indicators.forEach(indicator => {
    const card = document.createElement("article");
    card.classList.add("indicator-card");

    card.innerHTML = `
      <div class="indicator-icon">
        ${
          indicator.id === "forest-area"
            ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"
                fill="none" stroke="currentColor" stroke-width="2.5"
                stroke-linecap="round" stroke-linejoin="round"
                aria-hidden="true">
                <path d="M18 72 L29 55 L23 55 L34 39 L29 39 L40 22 L51 39 L46 39 L57 55 L51 55 L62 72 Z"/>
                <path d="M40 72 V88"/>
                <path d="M43 62 L57 42 L51 42 L67 20 L83 42 L77 42 L91 62 Z"/>
                <path d="M67 62 V88"/>
              </svg>`
            : indicator.id === "co2-emissions"
              ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"
                  fill="none" stroke="currentColor" stroke-width="2.8"
                  stroke-linecap="round" stroke-linejoin="round"
                  aria-hidden="true">
                  <path d="M15 63 C15 54 22 48 31 48 C33 34 44 26 57 29 C68 31 74 40 74 49 C86 49 92 56 92 65 C92 73 86 79 77 79 H28 C20 79 15 72 15 63 Z"/>
                  <path d="M15 79 H92"/>
                </svg>`
              : indicator.id === "renewable-energy"
                ? `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"
                    fill="none" stroke="currentColor" stroke-width="4"
                    stroke-linecap="round" stroke-linejoin="round"
                    aria-hidden="true">
                    <path d="M76 17 L35 54 H59 L24 86"/>
                  </svg>`
                : ""
        }
      </div>
      <h3>${indicator.name}</h3>
      <p>${indicator.description}</p>
      <div class="indicator-value">
        <span>
          ${
            indicator.latestObservation
            ? indicator.latestObservation.value.toFixed(2)
            : "N/A"
          }
        </span>
        <small>${indicator.unit}</small>
      </div>
      <p>
        <strong>Reporting year:</strong>
        ${indicator.latestObservation?.year ?? "Unavailable"}
      </p>
      <p>
        <strong>Historical coverage:</strong>
        ${
        indicator.earliestYear !== null
          ? `${indicator.earliestYear} to ${indicator.latestYear}`
          : "No historical data available"
        }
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