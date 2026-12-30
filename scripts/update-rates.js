const fs = require('fs');
const path = require('path');

const GOLD_URLS = [
  'https://www.goodreturns.in/gold-rates/tirunelveli.html',
  'https://www.goodreturns.in/gold-rates/madurai.html'
];
const SILVER_URLS = [
  'https://www.goodreturns.in/silver-rates/tirunelveli.html',
  'https://www.goodreturns.in/silver-rates/madurai.html'
];

const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'rates.json');

async function getText(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
          'Accept-Language': 'en-IN,en;q=0.9'
        }
      });
      if (!res.ok) { console.log('Skipped', url, res.status); continue; }
      const html = await res.text();
      console.log('Using', url);
      return html
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&#8377;|&#x20b9;|&#X20B9;/gi, '₹')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ');
    } catch (e) {
      console.log('Failed', url, e.message);
    }
  }
  throw new Error('No page could be loaded');
}

const num = s => parseFloat(s.replace(/,/g, ''));
const first = (text, patterns) => {
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return num(m[1]);
  }
  return null;
};

function debugAround(text, label) {
  const i = text.search(new RegExp(label, 'i'));
  console.error('--- text around "' + label + '" ---');
  console.error(i >= 0 ? text.substring(Math.max(0, i - 30), i + 200) : '(not found)');
}

(async () => {
  const goldText   = await getText(GOLD_URLS);
  const silverText = await getText(SILVER_URLS);

  // Main rate table: "24K Gold /g ₹13,118", "22K Gold /g ₹12,025", "Silver /g ₹175"
  const gold24 = first(goldText, [/24\s*K\s*Gold\s*\/\s*g\s*₹\s*([\d,]+(?:\.\d+)?)/i]);
  const gold22 = first(goldText, [/22\s*K\s*Gold\s*\/\s*g\s*₹\s*([\d,]+(?:\.\d+)?)/i]);
  const silver = first(silverText, [
    /Silver\s*\/\s*g\s*₹\s*([\d,]+(?:\.\d+)?)/i,
    /silver[^₹]{0,60}today is\s*₹\s*([\d,]+(?:\.\d+)?)\s*per gram/i
  ]);

  const ok = gold24 && gold22 && silver &&
             gold24 > gold22 &&
             gold24 > 1000 && gold24 < 100000 &&
             silver > 10 && silver < 1000;

  if (!ok) {
    console.error('Could not read valid rates:', { gold24, gold22, silver });
    debugAround(goldText, '24K Gold');
    debugAround(silverText, 'Silver /g');
    process.exit(1);
  }

  const updatedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify({ gold24, gold22, silver, updatedAt, source: 'GoodReturns' }, null, 2)
  );
  console.log('Saved to', OUTPUT_FILE);
  console.log({ gold24, gold22, silver });
})().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});