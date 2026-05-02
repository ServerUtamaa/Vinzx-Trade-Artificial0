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
    const commodities = symbols.filter(s => s.market === 'commodities');
    
    console.log("Commodities:", commodities.map(c => c.symbol + ' - ' + c.display_name));
  }
  ws.close();
});
