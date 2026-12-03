/* Unit 4 drills: Search Engine Optimization (keyword density, organic traffic from rankings, traffic growth after an SEO audit). */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, relField, intField, selField, tableMd } = K;
  const N = (n) => (+(+n).toFixed(2)).toLocaleString('en-IN');
  const inr = (n) => '₹' + N(n);
  const f2 = (n) => String(+(+n).toFixed(2));

  K.add('u4-density', {
    unit: 4, sec: 'On-page SEO', title: 'Keyword density',
    gen: () => {
      const kw = pick([['running shoes', 2], ['SEO', 1], ['digital marketing course', 3], ['organic tea', 2], ['Pune hotels', 2], ['smartphone', 1]]);
      const words = rnd(4, 30) * 50, count = rnd(2, Math.max(3, Math.round(words * 0.05 / kw[1])));
      const d = (count * kw[1] / words) * 100;
      const v = d > 3 ? 'Too high: keyword stuffing' : d < 0.5 ? 'Too low' : 'Natural (about 0.5–3%)';
      const target = 2, maxUses = Math.floor((target / 100) * words / kw[1]);
      return {
        q: `A ${N(words)}-word blog post uses the keyword **“${kw[0]}”** (${kw[1]} word${kw[1] > 1 ? 's' : ''}) **${count} times**. Find the keyword density, judge it, and find the largest number of uses that keeps density at or below 2%.`,
        fields: [relField('Keyword density (%)', d), selField('Verdict', ['Too low', 'Natural (about 0.5–3%)', 'Too high: keyword stuffing'], v), intField('Max uses for ≤ 2%', maxUses)],
        sol: `**Keyword density = (occurrences × words in the keyword) ÷ total words × 100**\n\n= (${count} × ${kw[1]}) ÷ ${N(words)} × 100 = **${f2(d)}%** → **${v}**\n\nMax uses for ≤ 2%: occurrences ≤ 0.02 × ${N(words)} ÷ ${kw[1]} = ${f2((0.02 * words) / kw[1])} → **${maxUses}**.\n\n(Some tools count a phrase as one word: ${count} ÷ ${N(words)} × 100 = ${f2((count / words) * 100)}%. State the formula you use.) Keyword stuffing is a **black-hat** tactic; Google's Panda update penalised thin, stuffed content. Put the keyword in the title, H1, first 100 words, URL and meta description, then write naturally.`,
      };
    },
  });

  K.add('u4-organic', {
    unit: 4, sec: 'Optimise organic search ranking', title: 'Organic traffic and revenue from a ranking',
    gen: () => {
      const vol = rnd(5, 200) * 100, pos = pick([[1, 28], [2, 15], [3, 11], [5, 6], [8, 3]]), cvr = rnd(10, 50) / 10, aov = rnd(4, 60) * 50;
      const newPos = pick([[1, 28], [2, 15], [3, 11]].filter((p) => p[0] < pos[0]).concat(pos[0] === 1 ? [[1, 28]] : []));
      const vis = (vol * pos[1]) / 100, conv = (vis * cvr) / 100, rev = conv * aov;
      const vis2 = (vol * newPos[1]) / 100;
      return {
        q: `A keyword has **${N(vol)} searches per month**. Your page ranks **#${pos[0]}**, where the organic CTR is about **${pos[1]}%**. **${f2(cvr)}%** of visitors buy, average order **${inr(aov)}**. Find monthly organic visits, sales and revenue${newPos[0] !== pos[0] ? `, and the visits if SEO lifts the page to **#${newPos[0]}** (CTR **${newPos[1]}%**)` : ''}.`,
        fields: [relField('Organic visits / month', vis), relField('Sales / month', conv), relField('Revenue / month (₹)', rev), ...(newPos[0] !== pos[0] ? [relField(`Visits at #${newPos[0]}`, vis2)] : [])],
        sol: `- Visits = searches × CTR at that position = ${N(vol)} × ${pos[1]}% = **${N(vis)}**\n- Sales = visits × conversion rate = ${N(vis)} × ${f2(cvr)}% = **${N(conv)}**\n- Revenue = sales × order value = ${N(conv)} × ${inr(aov)} = **${inr(rev)}**${newPos[0] !== pos[0] ? `\n- At #${newPos[0]}: ${N(vol)} × ${newPos[1]}% = **${N(vis2)}** visits (${f2(vis2 / vis)}× more, for no extra ad spend)` : ''}\n\nThis is why SEO aims for the top 3: most clicks go to the first few organic results, and organic clicks cost nothing per click (unlike PPC).`,
      };
    },
  });

  K.add('u4-audit', {
    unit: 4, sec: 'Website SEO auditing', title: 'Before/after an SEO audit',
    gen: () => {
      const t0 = rnd(20, 400) * 50, g = rnd(10, 120), t1 = Math.round(t0 * (1 + g / 100));
      const b0 = rnd(55, 80), b1 = b0 - rnd(5, 25);
      const k0 = rnd(5, 30), k1 = k0 + rnd(3, 40);
      return {
        q: `After an SEO audit (fixed broken links, compressed images, added meta descriptions, submitted a new XML sitemap), monthly organic sessions went from **${N(t0)}** to **${N(t1)}**, bounce rate from **${b0}%** to **${b1}%**, and keywords ranking on page 1 from **${k0}** to **${k1}**. Find the organic traffic growth %, the change in bounce rate (percentage points) and the % increase in page-1 keywords.`,
        fields: [relField('Organic traffic growth (%)', ((t1 - t0) / t0) * 100), intField('Bounce rate change (percentage points, fall = positive)', b0 - b1), relField('Increase in page-1 keywords (%)', ((k1 - k0) / k0) * 100)],
        sol: `- Traffic growth = (${N(t1)} − ${N(t0)}) ÷ ${N(t0)} × 100 = **${f2(((t1 - t0) / t0) * 100)}%**\n- Bounce rate fell by ${b0} − ${b1} = **${b0 - b1} percentage points** (relative fall ${f2(((b0 - b1) / b0) * 100)}%)\n- Page-1 keywords: (${k1} − ${k0}) ÷ ${k0} × 100 = **${f2(((k1 - k0) / k0) * 100)}%**\n\nThese are the KPIs tracked in SEO **maintenance** with Google Search Console (impressions, clicks, position, indexing) and Google Analytics (sessions, bounce/engagement, conversions).`,
      };
    },
  });
})();
