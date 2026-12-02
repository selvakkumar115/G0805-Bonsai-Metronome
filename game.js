
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#102b20";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = "#a8d88b";
ctx.font = "32px Arial";
ctx.textAlign = "center";

ctx.fillText(
    "BONSAI METRONOME",
    canvas.width / 2,
    canvas.height / 2
);

console.log("G0805 Phase 01 initialized!");
