const palette = {
  cream: "#fbf5ea",
  parchment: "#eadcc3",
  gold: "#d5b56f",
  bronze: "#8a6038",
  espresso: "#211814",
  plum: "#74639a",
  petal: "#e993cf",
  teal: "#67b9b5",
};

const motifMap = {
  mandala: ["#74639a", "#d5b56f", "#e993cf"],
  bottle: ["#67b9b5", "#74639a", "#d5b56f"],
  mirror: ["#d5b56f", "#fbf5ea", "#67b9b5"],
  mdf: ["#8a6038", "#d5b56f", "#fbf5ea"],
  wall: ["#211814", "#d5b56f", "#e993cf"],
  festival: ["#e993cf", "#d5b56f", "#74639a"],
};

function encode(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function productArtwork(type = "mandala", label = "TBG") {
  const colors = motifMap[type] || motifMap.mandala;
  const petals = Array.from({ length: 24 }, (_, index) => {
    const angle = index * 15;
    const fill = colors[index % colors.length];
    return `<ellipse cx="300" cy="138" rx="16" ry="72" fill="${fill}" opacity=".82" transform="rotate(${angle} 300 300)" />`;
  }).join("");

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100">
    <defs>
      <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${palette.cream}"/>
        <stop offset=".58" stop-color="${palette.parchment}"/>
        <stop offset="1" stop-color="#f8efe0"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="28" stdDeviation="28" flood-color="#211814" flood-opacity=".22"/>
      </filter>
      <pattern id="grain" width="80" height="80" patternUnits="userSpaceOnUse">
        <circle cx="10" cy="18" r="1.2" fill="#8a6038" opacity=".12"/>
        <circle cx="50" cy="34" r=".9" fill="#211814" opacity=".08"/>
        <circle cx="72" cy="66" r="1.4" fill="#d5b56f" opacity=".18"/>
      </pattern>
    </defs>
    <rect width="900" height="1100" fill="url(#bg)"/>
    <rect width="900" height="1100" fill="url(#grain)"/>
    <circle cx="736" cy="170" r="118" fill="${palette.teal}" opacity=".2"/>
    <circle cx="142" cy="906" r="172" fill="${palette.plum}" opacity=".16"/>
    <g filter="url(#shadow)" transform="translate(150 188)">
      <rect x="102" y="164" width="396" height="548" rx="198" fill="#fffaf1" opacity=".92"/>
      <circle cx="300" cy="438" r="240" fill="${colors[0]}" opacity=".12"/>
      ${petals}
      <circle cx="300" cy="300" r="140" fill="none" stroke="${palette.espresso}" stroke-width="7" opacity=".82"/>
      <circle cx="300" cy="300" r="84" fill="none" stroke="${colors[1]}" stroke-width="12"/>
      <circle cx="300" cy="300" r="34" fill="${colors[2]}"/>
      <path d="M278 144h44v-98h64v98h22c38 0 70 31 70 70v320c0 94-76 170-170 170h-16c-94 0-170-76-170-170V214c0-39 32-70 70-70h86Z" fill="${type === "bottle" ? colors[0] : "none"}" stroke="${palette.espresso}" stroke-width="10" opacity="${type === "bottle" ? ".92" : ".18"}"/>
      <text x="300" y="806" text-anchor="middle" font-size="54" font-family="Georgia, serif" fill="${palette.espresso}">${label}</text>
    </g>
  </svg>`;

  return encode(svg);
}
