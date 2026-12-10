// Gift EAN-13s begin with 0, so all six left digits use odd parity.
export function drawInviteBarcode(canvas, code) {
  const patterns = ["0001101","0011001","0010011","0111101","0100011",
    "0110001","0101111","0111011","0110111","0001011"];
  const left = [...code.slice(1, 7)].map(d => patterns[d]).join("");
  const right = [...code.slice(7)].map(d => patterns[d]).join("").replace(/[01]/g, bit => bit === "1" ? "0" : "1");
  const bars = "101" + left + "01010" + right + "101";
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "black";
  for (let i = 0; i < bars.length; i++) {
    if (bars[i] === "1") ctx.fillRect((i + 12) * 3, 8, 3, 80);
  }
}
