const axios = require('axios');

let cache = null;
let lastFetch = 0;
const TTL = parseInt(process.env.RATE_CACHE_TTL || '86400', 10) * 1000;

async function getRates() {
  const now = Date.now();
  if (cache && (now - lastFetch) < TTL) return cache;
  try {
    const { data } = await axios.get('https://api.privatbank.ua/p24api/pubinfo?json&exchange&coursid=5');
    const map = {};
    data.forEach(r => {
      map[r.ccy] = parseFloat(r.sale);
    });
    map['UAH'] = 1;
    cache = map;
    lastFetch = now;
    return map;
  } catch (err) {
    console.error('Failed to fetch rates', err.message);
    if (cache) return cache;
    throw err;
  }
}

async function convert(value, from, to) {
  const rates = await getRates();
  if (from === to) return value;
  if (from === 'UAH') {
    const rate = rates[to];
    if (!rate) throw new Error('Rate not available');
    return +(value / rate).toFixed(2);
  }
  if (to === 'UAH') {
    const rate = rates[from];
    if (!rate) throw new Error('Rate not available');
    return +(value * rate).toFixed(2);
  }
  const toUAH = await convert(value, from, 'UAH');
  return await convert(toUAH, 'UAH', to);
}

module.exports = { getRates, convert };
