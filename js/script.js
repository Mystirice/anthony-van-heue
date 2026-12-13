const huidigJaar = new Date().getFullYear();

for (const plek of document.querySelectorAll("[data-jaar]")) {
  plek.textContent = huidigJaar;
}

const pagina = document.documentElement;
const modusKnop = document.querySelector("#modus-knop");

if (modusKnop) {
  function zetModus(donker) {
    pagina.classList.toggle("dark", donker);
    modusKnop.setAttribute(
      "aria-label",
      donker ? "Lichte modus inschakelen" : "Donkere modus inschakelen"
    );
  }

  const bewaardeModus = localStorage.getItem("modus");
  const toestelIsDonker = window.matchMedia("(prefers-color-scheme: dark)").matches;

  zetModus(bewaardeModus === null ? toestelIsDonker : bewaardeModus === "donker");

  modusKnop.addEventListener("click", () => {
    const donker = !pagina.classList.contains("dark");
    zetModus(donker);
    localStorage.setItem("modus", donker ? "donker" : "licht");
  });
}

const lijst = document.querySelector("#projecten-lijst");
const melding = document.querySelector("#projecten-melding");
const sjabloon = document.querySelector("#project-kaart");

if (lijst && melding && sjabloon) {
  fetch("json/projecten.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP-fout ${response.status}`);
      }

      return response.json();
    })
    .then((projecten) => {
      if (projecten.length === 0) {
        melding.textContent = "Er staan momenteel geen projecten online.";
        return;
      }

      for (const project of projecten) {
        const kaartje = sjabloon.content.cloneNode(true);
        const afbeelding = kaartje.querySelector("img");
        const bron = kaartje.querySelector("figcaption");

        if (project.bron) {
          bron.textContent = `Bron: ${project.bron}`;
        } else {
          bron.remove();
        }

        afbeelding.src = project.afbeelding;
        afbeelding.alt = project.alt;
        kaartje.querySelector("h2").textContent = project.titel;
        kaartje.querySelector("p").textContent = project.samenvatting;
        kaartje.querySelector("a").href = project.link;

        lijst.append(kaartje);
      }

      melding.textContent = "";
    })
    .catch((fout) => {
      melding.textContent = "De projecten konden niet worden geladen.";
      console.error(fout);
    });
}

const kaartElement = document.querySelector("#kaart");

if (kaartElement && typeof L !== "undefined") {
  const kaart = L.map(kaartElement).setView([51.1305, 4.2915], 14);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers',
  }).addTo(kaart);
  L.circle([51.1305, 4.2915], {
    color: "#03588C",
    fillColor: "#7DD3FC",
    fillOpacity: 0.25,
    weight: 2,
    radius: 800
  }).addTo(kaart);
  const logoMarker = L.icon({
    iconUrl: "images/AVH_LOGO.webp",
    iconSize: [60, 60],
    iconAnchor: [30, 30],
    popupAnchor: [0, -30]
  });

  L.marker([51.1305, 4.2915], { icon: logoMarker })
    .addTo(kaart)
    .bindPopup("Rupelmonde, België");
}