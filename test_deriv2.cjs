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
    const oil = symbols.filter(s => s.symbol.includes('WTI') || s.symbol.includes('CRUDE') || s.display_name.includes('Crude') || s.display_name.includes('WTI') || s.display_name.includes('Oil'));
    
    console.log("OIL:", oil);
  }
  ws.close();
});
