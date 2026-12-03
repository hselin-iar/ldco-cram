/* Unit 5 drills: Emerging trends (affiliate commission, influencer cost per engagement, AI personalisation lift,
   chatbot savings, OTT ad cost per completed view). */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, relField, intField, selField } = K;
  const N = (n) => (+(+n).toFixed(2)).toLocaleString('en-IN');
  const inr = (n) => '₹' + N(n);
  const f2 = (n) => String(+(+n).toFixed(2));

  K.add('u5-affiliate', {
    unit: 5, sec: 'Affiliate marketing', title: 'Affiliate commission',
    gen: () => {
      const clicks = rnd(5, 200) * 50, cvr = rnd(10, 60) / 10, price = rnd(5, 100) * 50, com = pick([4, 5, 6, 8, 10, 12, 15, 20]);
      const sales = Math.round((clicks * cvr) / 100), revenue = sales * price, pay = (revenue * com) / 100;
      if (!sales) return K.D['u5-affiliate'].gen();
      return {
        q: `A blogger's affiliate link sent **${N(clicks)} clicks** to an online store; **${N(sales)}** of them bought a product priced **${inr(price)}**. The commission rate is **${com}%** (cost-per-sale model). Find the sales revenue, the affiliate's commission and the merchant's revenue after commission.`,
        fields: [relField('Sales revenue (₹)', revenue), relField('Commission earned (₹)', pay), relField('Merchant keeps (₹)', revenue - pay)],
        sol: `- Revenue = sales × price = ${N(sales)} × ${inr(price)} = **${inr(revenue)}**\n- **Commission = revenue × rate** = ${inr(revenue)} × ${com}% = **${inr(pay)}**\n- Merchant keeps = ${inr(revenue)} − ${inr(pay)} = **${inr(revenue - pay)}**\n\nConversion rate of the link = ${N(sales)} ÷ ${N(clicks)} × 100 = ${f2((sales / clicks) * 100)}%. Affiliate marketing is **performance-based**: the merchant pays only for results (sale, lead or click), tracked by a unique affiliate link/cookie (e.g. Amazon Associates).`,
      };
    },
  });

  K.add('u5-influencer', {
    unit: 5, sec: 'Influencer marketing', title: 'Influencer: engagement and cost per engagement',
    gen: () => {
      const tiers = [['nano', 1000, 9999], ['micro', 10000, 99999], ['macro', 100000, 999999]];
      const pickT = () => { const t = pick(tiers); return [t[0], Math.round(rnd(t[1], t[2]) / 100) * 100]; };
      const A = pickT(), B = pickT();
      const erA = rnd(15, 90) / 10, erB = rnd(10, 60) / 10;
      const feeA = Math.round(A[1] * rnd(5, 30) / 1000) * 10, feeB = Math.round(B[1] * rnd(5, 30) / 1000) * 10;
      const eA = (A[1] * erA) / 100, eB = (B[1] * erB) / 100, cA = feeA / eA, cB = feeB / eB;
      if (Math.abs(cA - cB) / Math.min(cA, cB) < 0.05 || feeA < 100 || feeB < 100) return K.D['u5-influencer'].gen();
      return {
        q: `Influencer A (${A[0]}): **${N(A[1])} followers**, engagement rate **${f2(erA)}%**, fee **${inr(feeA)}** per post. Influencer B (${B[0]}): **${N(B[1])} followers**, engagement rate **${f2(erB)}%**, fee **${inr(feeB)}**. Find expected engagements and cost per engagement for each, and which is better value.`,
        fields: [relField('Engagements A', eA), relField('Cost per engagement A (₹)', cA), relField('Engagements B', eB), relField('Cost per engagement B (₹)', cB), selField('Better value', ['Influencer A', 'Influencer B'], cA < cB ? 'Influencer A' : 'Influencer B')],
        sol: `- Engagements = followers × ER: A = ${N(A[1])} × ${f2(erA)}% = **${N(eA)}**; B = ${N(B[1])} × ${f2(erB)}% = **${N(eB)}**\n- **Cost per engagement = fee ÷ engagements**: A = ${inr(feeA)} ÷ ${N(eA)} = **${inr(cA)}**; B = ${inr(feeB)} ÷ ${N(eB)} = **${inr(cB)}**\n- Better value: **${cA < cB ? 'Influencer A' : 'Influencer B'}**\n\nTiers: nano (1K–10K), micro (10K–100K), macro (100K–1M), mega (1M+). Smaller influencers usually have higher engagement and trust; check audience fit and fake followers, and require #ad/paid-partnership disclosure (ASCI guidelines in India).`,
      };
    },
  });

  K.add('u5-personal', {
    unit: 5, sec: 'AI-powered personalization', title: 'Revenue lift from AI personalisation',
    gen: () => {
      const vis = rnd(10, 300) * 1000, c0 = rnd(10, 40) / 10, lift = rnd(10, 60), aov = rnd(5, 60) * 50;
      const c1 = c0 * (1 + lift / 100), s0 = (vis * c0) / 100, s1 = (vis * c1) / 100;
      return {
        q: `An online store gets **${N(vis)} visitors a month** and converts **${f2(c0)}%**. AI product recommendations raise the conversion rate by **${lift}%** (relative). Average order value is **${inr(aov)}**. Find the new conversion rate, the extra orders per month and the extra revenue per month.`,
        fields: [relField('New conversion rate (%)', c1), relField('Extra orders / month', s1 - s0), relField('Extra revenue / month (₹)', (s1 - s0) * aov)],
        sol: `- New conversion rate = ${f2(c0)}% × (1 + ${lift}/100) = **${f2(c1)}%** (a relative lift; the absolute rise is ${f2(c1 - c0)} percentage points)\n- Orders before = ${N(vis)} × ${f2(c0)}% = ${N(s0)}; after = ${N(vis)} × ${f2(c1)}% = ${N(s1)} → **extra ${N(s1 - s0)}**\n- Extra revenue = ${N(s1 - s0)} × ${inr(aov)} = **${inr((s1 - s0) * aov)}**\n\nAI personalisation (recommendations like Amazon/Netflix, dynamic content, personalised e-mails, predictive offers) uses browsing and purchase data, so it must respect consent and privacy rules (DPDP Act 2023 in India, GDPR in the EU).`,
      };
    },
  });

  K.add('u5-chatbot', {
    unit: 5, sec: 'Chatbots', title: 'Chatbot: queries handled and cost saved',
    gen: () => {
      const q = rnd(10, 200) * 100, auto = rnd(40, 85), cH = rnd(30, 150), cB = rnd(2, 15);
      const handled = (q * auto) / 100, before = q * cH, after = handled * cB + (q - handled) * cH;
      return {
        q: `A brand gets **${N(q)} customer queries a month**. A human agent costs **${inr(cH)} per query**. A chatbot resolves **${auto}%** of queries at **${inr(cB)} per query**; the rest go to humans. Find the queries the bot resolves, the monthly cost with the bot and the monthly saving.`,
        fields: [relField('Queries resolved by bot', handled), relField('Monthly cost with chatbot (₹)', after), relField('Monthly saving (₹)', before - after)],
        sol: `- Bot resolves = ${N(q)} × ${auto}% = **${N(handled)}**; humans handle ${N(q - handled)}\n- Cost before = ${N(q)} × ${inr(cH)} = ${inr(before)}\n- **Cost with bot** = ${N(handled)} × ${inr(cB)} + ${N(q - handled)} × ${inr(cH)} = **${inr(after)}**\n- **Saving** = ${inr(before)} − ${inr(after)} = **${inr(before - after)}** (${f2(((before - after) / before) * 100)}%)\n\nBeyond cost: 24×7 instant replies, lead capture and qualification, order tracking, personalised recommendations, and conversational commerce on WhatsApp/website (e.g. WhatsApp Business API bots).`,
      };
    },
  });

  K.add('u5-ott', {
    unit: 5, sec: 'OTT platforms', title: 'OTT video ad: cost and cost per completed view',
    gen: () => {
      const imp = rnd(10, 300) * 1000, cpm = rnd(15, 60) * 10, vcr = rnd(60, 95);
      const cost = (imp * cpm) / 1000, done = (imp * vcr) / 100;
      return {
        q: `A brand buys **${N(imp)} impressions** of a 20-second pre-roll ad on an OTT platform at a CPM of **${inr(cpm)}**. The video completion rate is **${vcr}%**. Find the total cost, the number of completed views and the cost per completed view (CPCV).`,
        fields: [relField('Total cost (₹)', cost), intField('Completed views', Math.round(done)), relField('Cost per completed view (₹)', cost / done)],
        sol: `- **Cost = impressions ÷ 1000 × CPM** = ${N(imp)} ÷ 1000 × ${inr(cpm)} = **${inr(cost)}**\n- Completed views = ${N(imp)} × ${vcr}% = **${N(Math.round(done))}**\n- **CPCV = cost ÷ completed views** = ${inr(cost)} ÷ ${N(done)} = **${inr(cost / done)}**\n\nOTT (over-the-top: Netflix, JioCinema/JioHotstar, SonyLIV, Amazon Prime Video, MX Player) ads reach cord-cutting, connected-TV and mobile audiences with targeting by region, language, device and interests, and high completion rates because pre-rolls are often non-skippable.`,
      };
    },
  });
})();
