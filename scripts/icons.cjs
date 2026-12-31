const { Resvg } = require("@resvg/resvg-js");
const fs = require("node:fs");
fs.mkdirSync("assets/icons", { recursive: true });
const face = `<path d="M26 65Q17 12 32 18L58 33Q80 29 102 33L128 18Q143 12 134 65C158 146 2 146 26 65Z" fill="#ffba74" stroke="#35234c" stroke-width="6" stroke-linejoin="round"/>
<path d="M34 48L33 29L49 39M126 48L127 29L111 39" fill="#fa8388"/>
<path d="M65 36l5 12M80 35v15M95 36l-5 12" stroke="#d37845" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="80" cy="94" rx="32" ry="22" fill="#fff1d6"/>
<g fill="#35234c"><ellipse cx="55" cy="72" rx="7" ry="10"/><ellipse cx="105" cy="72" rx="7" ry="10"/></g>
<g fill="white"><circle cx="53" cy="69" r="2.8"/><circle cx="103" cy="69" r="2.8"/></g>
<path d="M69 89Q75 96 80 87Q85 96 91 89M77 83H83L80 86Z" fill="none" stroke="#35234c" stroke-width="4" stroke-linecap="round"/>
<path d="M36 86h9M115 86h9" stroke="#fa8388" stroke-width="8" stroke-linecap="round"/>`;
for (const name of ["icon", "foreground"]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 160 160">${name === "icon" ? '<rect width="160" height="160" fill="#6C5CE7"/>' : ""}<g transform="translate(80,80) scale(${name === "icon" ? 1 : 0.8}) translate(-80,-69)">${face}</g></svg>`;
  fs.writeFileSync(
    "assets/icons/" + name + ".png",
    new Resvg(svg).render().asPng(),
  );
}
