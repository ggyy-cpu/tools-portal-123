// Resistor color codes: band colors in, resistance and tolerance out.

// ---- What each color means ----
// digit: the number it stands for
// power: as a multiplier, how many times to multiply by ten (gold and silver divide)
// tolerance: how far off the real value may be, in percent
// A color without one of these isn't offered for that kind of band.
const COLORS = {
  black: { fill: "#000000", digit: 0, power: 0 },
  brown: { fill: "#7a4419", digit: 1, power: 1, tolerance: 1 },
  red: { fill: "#d32020", digit: 2, power: 2, tolerance: 2 },
  orange: { fill: "#f58220", digit: 3, power: 3 },
  yellow: { fill: "#ffe600", digit: 4, power: 4 },
  green: { fill: "#1f8a3b", digit: 5, power: 5, tolerance: 0.5 },
  blue: { fill: "#1f55c4", digit: 6, power: 6, tolerance: 0.25 },
  violet: { fill: "#8436b5", digit: 7, power: 7, tolerance: 0.1 },
  grey: { fill: "#8a8a8a", digit: 8, power: 8 },
  white: { fill: "#ffffff", digit: 9, power: 9 },
  gold: { fill: "#b8902f", power: -1, tolerance: 5 },
  silver: { fill: "#c4c8cc", power: -2, tolerance: 10 },
};

// ---- Calculation (doesn't touch the page) ----

// Computers store decimals slightly inexactly (0.1 + 0.2 gives 0.30000000000000004).
// Rounding to 10 digits hides that without changing any real result.
function tidy(number) {
  return Number(number.toPrecision(10));
}

function calculate(digitColors, multiplierColor, toleranceColor) {
  const digits = Number(digitColors.map((color) => COLORS[color].digit).join(""));
  const multiplier = 10 ** COLORS[multiplierColor].power;
  const tolerance = COLORS[toleranceColor].tolerance;
  const ohms = tidy(digits * multiplier);
  const margin = tidy((ohms * tolerance) / 100);
  return {
    digits,
    multiplier,
    tolerance,
    ohms,
    margin,
    lowest: tidy(ohms - margin),
    highest: tidy(ohms + margin),
  };
}

function formatNumber(number) {
  return number.toLocaleString("en-US", { maximumFractionDigits: 10 });
}

// Uses the usual short units: 4700 becomes "4.7 kΩ".
// \u00a0 is a space that keeps the number and its unit on the same line.
function formatOhms(ohms) {
  const units = [[1e9, "GΩ"], [1e6, "MΩ"], [1e3, "kΩ"]];
  const [size, name] = units.find(([unitSize]) => ohms >= unitSize) || [1, "Ω"];
  return `${formatNumber(tidy(ohms / size))}\u00a0${name}`;
}

// ---- Page ----

const form = document.getElementById("resistor-form");
const selects = {};

function capitalize(word) {
  return word[0].toUpperCase() + word.slice(1);
}

function fillSelect(id, property, describe, initialColor) {
  const select = document.getElementById(id);
  for (const [name, color] of Object.entries(COLORS)) {
    // A resistor's first band is never black, because a number doesn't start with 0.
    if (color[property] === undefined || (id === "digit1" && name === "black")) continue;
    const label = `${capitalize(name)} (${describe(color[property])})`;
    const selected = name === initialColor;
    select.add(new Option(label, name, selected, selected));
  }
  selects[id] = select;
}

function drawBands(colors) {
  const group = document.getElementById("drawing-bands");
  group.replaceChildren();
  const spacing = colors.length === 5 ? 34 : 44;
  colors.forEach((color, index) => {
    const isTolerance = index === colors.length - 1;
    const band = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    band.setAttribute("class", "drawing-band");
    band.setAttribute("x", isTolerance ? 280 : 104 + index * spacing);
    band.setAttribute("y", 20);
    band.setAttribute("width", 20);
    band.setAttribute("height", 80);
    band.setAttribute("fill", COLORS[color].fill);
    group.append(band);
  });
  document.getElementById("drawing")
    .setAttribute("aria-label", `Resistor with these bands: ${colors.join(", ")}`);
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function update() {
  const hasFiveBands = form.elements["band-count"].value === "5";
  selects.digit3.closest(".band").hidden = !hasFiveBands;
  form.querySelectorAll(".band:not([hidden]) .band-number").forEach((span, index) => {
    span.textContent = index + 1;
  });
  for (const select of Object.values(selects)) {
    select.closest(".band").querySelector(".swatch").style.background = COLORS[select.value].fill;
  }

  const digitColors = [selects.digit1.value, selects.digit2.value];
  if (hasFiveBands) digitColors.push(selects.digit3.value);
  const multiplierColor = selects.multiplier.value;
  const toleranceColor = selects.tolerance.value;
  const result = calculate(digitColors, multiplierColor, toleranceColor);

  drawBands([...digitColors, multiplierColor, toleranceColor]);

  const value = formatOhms(result.ohms);
  const range = `${formatOhms(result.lowest)} to ${formatOhms(result.highest)}`;
  setText("value", `${value} ±${result.tolerance}%`);
  setText("range", `The real value can be anywhere from ${range}.`);

  const digitList = digitColors.map((color) => `${color} is ${COLORS[color].digit}`).join(", ");
  setText("step-digits", `Read the digits: ${digitList}. Together they make ${result.digits}.`);

  const plainOhms = `${formatNumber(result.ohms)}\u00a0Ω`;
  const sameAs = plainOhms === value ? "" : `, which is the same as ${value}`;
  setText("step-multiplier",
    `Use the multiplier, the number you multiply the digits by: ${multiplierColor} is ` +
    `×${formatNumber(result.multiplier)}. So ${result.digits}\u00a0×\u00a0` +
    `${formatNumber(result.multiplier)} = ${plainOhms}${sameAs}.`);

  setText("step-tolerance",
    `Add the tolerance, which is how far off the real value may be: ${toleranceColor} is ` +
    `±${result.tolerance}%. ${result.tolerance}% of ${value} is ${formatOhms(result.margin)}, ` +
    `so the real value is between ${range}.`.replace(" to ", " and "));
}

// Starts with a common resistor, 4.7 kΩ ±5%.
fillSelect("digit1", "digit", String, "yellow");
fillSelect("digit2", "digit", String, "violet");
fillSelect("digit3", "digit", String, "black");
fillSelect("multiplier", "power", (power) => `×${formatNumber(10 ** power)}`, "red");
fillSelect("tolerance", "tolerance", (percent) => `±${percent}%`, "gold");
form.addEventListener("change", update);
form.addEventListener("submit", (event) => event.preventDefault());
update();
