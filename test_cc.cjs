const fetch = require('node-fetch');

async function check() {
    const res = await fetch('https://min-api.cryptocompare.com/data/v2/histominute?fsym=USOIL&tsym=USD&limit=10');
    const json = await res.json();
    console.log("USOIL:", json.Response);
    
    const res2 = await fetch('https://min-api.cryptocompare.com/data/v2/histominute?fsym=NDX&tsym=USD&limit=10');
    const json2 = await res2.json();
    console.log("NDX:", json2.Response);
}
check();
