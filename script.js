
* {
  box-sizing: border-box;
}

body {
  background: #080f1e;
  color: #e2e8f0;
  font-family: Arial, sans-serif;
  text-align: center;
  margin: 0;
  padding: 20px 12px;
}

.game {
  max-width: 600px;
  margin: auto;
}

.game-header {
  padding: 25px 10px;
  border: 1px solid #164e63;
  background: linear-gradient(135deg, #10243c, #172554);
  border-radius: 16px;
  margin-bottom: 20px;
}

h1 {
  color: #38bdf8;
  font-size: 30px;
  letter-spacing: 3px;
  text-shadow: 0 0 15px #0284c7;
}

h2 {
  color: #7dd3fc;
  letter-spacing: 2px;
}

.eyebrow {
  color: #22d3ee;
  font-size: 11px;
  letter-spacing: 3px;
  font-weight: bold;
}

.scanner-panel,
.monster-panel,
.collection-panel {
  background: #111e32;
  border: 1px solid #263c58;
  border-radius: 15px;
  padding: 22px;
  margin-bottom: 18px;
  box-shadow: 0 8px 25px #0006;
}

#reader {
  width: 100%;
  margin: 20px auto;
  overflow: hidden;
  border-radius: 10px;
}

button {
  background: linear-gradient(135deg, #0284c7, #2563eb);
  color: white;
  border: none;
  padding: 13px 20px;
  margin: 5px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
  letter-spacing: 1px;
  cursor: pointer;
}

button:hover {
  filter: brightness(1.2);
}

button.secondary {
  background: #334155;
}

#status {
  color: #67e8f9;
  font-size: 13px;
}

.monster-panel {
  min-height: 190px;
  background: linear-gradient(145deg, #172554, #111e32);
}

.collection-panel {
  text-align: left;
}

.collection-panel h2 {
  text-align: center;
}

#collectionList {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.monster-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 12px;
  text-align: center;
}

.barcode-result {
  color: #94a3b8;
  font-size: 12px;
}

#barcodeNumber {
  color: #4ade80;
  font-weight: bold;
}

@media (max-width: 400px) {
  h1 {
    font-size: 23px;
  }

  .scanner-panel,
  .monster-panel,
  .collection-panel {
    padding: 15px;
  }
}
