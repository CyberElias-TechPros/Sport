const fs = require('fs');
(async () => {
  const url = 'https://www.espn.com/football/story/_/id/50783420/inter-miami-lionel-messi-mls-mvp';
  const r = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'curl/8.5.0' } });
  const h = await r.text();
  fs.writeFileSync('espn-sample.html', h);
  const re = /<div[^>]*class="([^"]*(?:body-copy|article-body|c-article)[^"]*)"/gi;
  let m; const set = new Set();
  while ((m = re.exec(h))) set.add(m[1]);
  console.log('candidate body classes:', [...set].join('\n'));
  const mainStart = h.indexOf('Email Print');
  console.log('Email Print marker at index:', mainStart);
  if (mainStart > 0) {
    console.log('snippet after marker:', h.slice(mainStart, mainStart + 400).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  }
  const hRe = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/g;
  const heads = [];
  while ((m = hRe.exec(h))) { const t = m[1].replace(/<[^>]+>/g, '').trim(); if (t && t.length < 120) heads.push(t); }
  console.log('headings sample:', heads.slice(0, 8).join(' | '));
})();
