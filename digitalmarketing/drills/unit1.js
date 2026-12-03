/* Unit 1 drills: Introduction to Digital Marketing (budget plan, traditional vs digital cost of reach, market growth). */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, sample, numField, relField, selField, tableMd } = K;
  const inr = (n) => '₹' + (+n.toFixed(2)).toLocaleString('en-IN');
  const f2 = (n) => String(+n.toFixed(2));

  K.add('u1-budget', {
    unit: 1, sec: 'Digital marketing plan', title: 'Split the marketing budget across channels',
    gen: () => {
      const chans = sample(['SEO', 'Social media ads', 'Google Ads (PPC)', 'Email marketing', 'Content & video', 'Influencer marketing'], 4);
      let left = 100; const pcts = [];
      for (let i = 0; i < 3; i++) { const hi = Math.min(45, left - 10 * (3 - i)); const p = 5 * rnd(2, hi / 5); pcts.push(p); left -= p; }
      pcts.push(left);
      const annual = pick([true, false]);
      const total = rnd(4, 40) * (annual ? 60000 : 5000);
      const [a, b] = sample([0, 1, 2, 3], 2);
      const amt = (i) => (total * pcts[i]) / 100;
      const per = annual ? 'year' : 'month';
      return {
        q: `A small business plans a digital marketing budget of **${inr(total)} per ${per}**, split as: ${chans.map((c, i) => `**${c} ${pcts[i]}%**`).join(', ')}. How much goes to **${chans[a]}** and to **${chans[b]}**${annual ? ' per month' : ''}?`,
        fields: [relField(`${chans[a]} (₹${annual ? ' per month' : ''})`, annual ? amt(a) / 12 : amt(a)), relField(`${chans[b]} (₹${annual ? ' per month' : ''})`, annual ? amt(b) / 12 : amt(b))],
        sol: `Channel budget = total × share ÷ 100${annual ? ', then ÷ 12 for a month' : ''}.\n\n` + tableMd(['Channel', 'Share', `Per ${per}`, ...(annual ? ['Per month'] : [])], chans.map((c, i) => [c, pcts[i] + '%', inr(amt(i)), ...(annual ? [inr(amt(i) / 12)] : [])])) +
          `\n\n- **${chans[a]}** = ${inr(total)} × ${pcts[a]} ÷ 100 = ${inr(amt(a))}${annual ? ` → ÷ 12 = **${inr(amt(a) / 12)}** per month` : ` = **${inr(amt(a))}**`}\n- **${chans[b]}** = ${inr(total)} × ${pcts[b]} ÷ 100 = ${inr(amt(b))}${annual ? ` → ÷ 12 = **${inr(amt(b) / 12)}** per month` : ` = **${inr(amt(b))}**`}\n\nIn the digital marketing plan the **budget** step comes after goals, audience and channel selection: money follows the channels that serve the SMART goals, and is re-allocated after measuring results.`,
      };
    },
  });

  K.add('u1-reachcost', {
    unit: 1, sec: 'Traditional vs digital marketing', title: 'Cost per 1,000 people reached: traditional vs digital',
    gen: () => {
      const trad = pick([['a newspaper ad', 'readers'], ['a radio spot campaign', 'listeners'], ['a city hoarding', 'passers-by'], ['a TV regional slot', 'viewers']]);
      const tCost = rnd(5, 60) * 5000, tReach = rnd(5, 40) * 10000;
      const dCost = rnd(2, 30) * 1000, dReach = rnd(4, 60) * 5000;
      const tc = (tCost / tReach) * 1000, dc = (dCost / dReach) * 1000;
      if (Math.abs(tc - dc) < 1) return K.D['u1-reachcost'].gen();
      const cheaper = tc < dc ? 'Traditional' : 'Digital';
      return {
        q: `A shop compares ${trad[0]} costing **${inr(tCost)}** that reaches about **${tReach.toLocaleString('en-IN')} ${trad[1]}** with an Instagram/Facebook campaign costing **${inr(dCost)}** that reaches **${dReach.toLocaleString('en-IN')} people**. Find the cost per 1,000 people reached for each, and which is cheaper.`,
        fields: [relField('Traditional: ₹ per 1,000 reached', tc), relField('Digital: ₹ per 1,000 reached', dc), selField('Cheaper per 1,000 reached', ['Traditional', 'Digital'], cheaper)],
        sol: `Cost per thousand reached (the CPM idea) = cost ÷ people reached × 1000.\n\n- Traditional: ${inr(tCost)} ÷ ${tReach.toLocaleString('en-IN')} × 1000 = **${inr(tc)}**\n- Digital: ${inr(dCost)} ÷ ${dReach.toLocaleString('en-IN')} × 1000 = **${inr(dc)}**\n\n**${cheaper}** is cheaper per 1,000 people here. Beyond cost, the exam point is that digital is also **measurable** (exact reach, clicks, conversions), **targeted** (age, location, interests), **interactive** and can be changed in **real time**, while the traditional reach figure is only an estimate.`,
      };
    },
  });

  K.add('u1-market', {
    unit: 1, sec: 'Digital advertising market in India', title: 'Market growth and digital share of ad spend',
    gen: () => {
      const y0 = rnd(2019, 2023);
      const v0 = rnd(25, 60) * 1000, g = rnd(12, 35);
      const v1 = Math.round(v0 * (1 + g / 100) / 100) * 100;
      const total = Math.round(v1 / (rnd(35, 60) / 100) / 100) * 100;
      const growth = ((v1 - v0) / v0) * 100, share = (v1 / total) * 100;
      return {
        q: `(Illustrative figures.) A country's digital advertising spend grew from **₹${v0.toLocaleString('en-IN')} crore** in ${y0} to **₹${v1.toLocaleString('en-IN')} crore** in ${y0 + 1}. Total advertising spend (all media) in ${y0 + 1} was **₹${total.toLocaleString('en-IN')} crore**. Find the year-on-year growth of digital ad spend and digital's share of total ad spend in ${y0 + 1}.`,
        fields: [relField('Growth of digital ad spend (%)', growth), relField('Digital share of total ad spend (%)', share)],
        sol: `- Growth % = (new − old) ÷ old × 100 = (${v1.toLocaleString('en-IN')} − ${v0.toLocaleString('en-IN')}) ÷ ${v0.toLocaleString('en-IN')} × 100 = **${f2(growth)}%**\n- Share % = digital ÷ total × 100 = ${v1.toLocaleString('en-IN')} ÷ ${total.toLocaleString('en-IN')} × 100 = **${f2(share)}%**\n\nIn India digital has overtaken TV as the largest ad medium, driven by cheap mobile data, smartphones, UPI/e-commerce and regional-language content (see the market card for the drivers).`,
      };
    },
  });
})();
