const WebSocket = require('ws');

const ws = new WebSocket('wss://ws.binaryws.com/websockets/v3?app_id=1089');

ws.on('open', function open() {
  ws.send(JSON.stringify({
    "active_symbols": "brief",
    "product_type": "basic"
  }));
});

ws.on('message', function incoming(data) {
  const response = JSON.parse(data);
  if (response.active_symbols) {
    const symbols = response.active_symbols;
    const oil = symbols.filter(s => s.symbol.includes('OIL') || s.display_name.includes('Oil'));
    const nasdaq = symbols.filter(s => s.symbol.includes('NAS') || s.symbol.includes('NDX') || s.symbol.includes('US100') || s.symbol.includes('TECH') || s.display_name.includes('100') || s.display_name.includes('Nasdaq'));
    
    console.log("OIL:", oil);
    console.log("NASDAQ:", nasdaq);
  }
  ws.close();
});
