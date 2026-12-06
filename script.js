document.addEventListener("DOMContentLoaded", () => {

  const startButton = document.getElementById("startButton");
  const stopButton = document.getElementById("stopButton");
  const barcodeNumber = document.getElementById("barcodeNumber");
  const statusText = document.getElementById("status");

  let scanner = null;

  async function startScanner() {
    try {
      if (scanner) return;

      if (typeof Html5Qrcode === "undefined") {
        statusText.textContent = "Scanner library failed to load.";
        return;
      }

      scanner = new Html5Qrcode("reader", {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13
        ]
      });

      statusText.textContent = "Starting camera...";

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 280, height: 140 }
        },
        (decodedText) => {
          if (/^\d{13}$/.test(decodedText)) {
            barcodeNumber.textContent = decodedText;
            statusText.textContent = "Barcode successfully scanned!";
            stopScanner();
          }
        },
        () => {}
      );

      statusText.textContent = "Camera ready! Scan a barcode.";

    } catch (error) {
      statusText.textContent = "Camera error: " + error.message;
      scanner = null;
    }
  }

  async function stopScanner() {
    if (scanner) {
      try {
        await scanner.stop();
        await scanner.clear();
      } catch (error) {
        console.log(error);
      }

      scanner = null;
      statusText.textContent = "Scanner stopped.";
    }
  }

  startButton.addEventListener("click", startScanner);
  stopButton.addEventListener("click", stopScanner);

});
