/* Unit 2 drills: Digital Marketing Terminology (CTR, conversion rate, CPC, CPM, CPA/CPL, ROI, ROAS, CAC, CLV, reach & frequency,
   email metrics, buying models, bounce rate). Formulas exactly as in the Unit 2 slides. */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, relField, intField, selField, tableMd } = K;
  const inr = (n) => '₹' + (+(+n).toFixed(2)).toLocaleString('en-IN');
  const N = (n) => (+(+n).toFixed(2)).toLocaleString('en-IN');
  const f2 = (n) => String(+(+n).toFixed(2));
  const f4 = (n) => String(+(+n).toFixed(4));

  K.add('u2-ctr', {
    unit: 2, sec: 'Performance metrics', title: 'Click-through rate (CTR)',
    gen: () => {
      const imp = rnd(2, 400) * 250, ctr = rnd(3, 80) / 10, clicks = Math.round((imp * ctr) / 100);
      if (clicks < 1) return K.D['u2-ctr'].gen();
      if (pick([true, true, false])) {
        const c = (clicks / imp) * 100;
        return {
          q: `An ad was shown **${N(imp)} times** (impressions) and received **${N(clicks)} clicks**. What is its CTR?`,
          fields: [relField('CTR (%)', c)],
          sol: `**CTR = Total measured clicks ÷ Total measured ad impressions × 100**\n\n= ${N(clicks)} ÷ ${N(imp)} × 100 = **${f2(c)}%**\n\n(Slide example: 5 clicks on 500 impressions → 5 ÷ 500 × 100 = 1%.) CTR measures how relevant and attractive the ad is to the people who see it.`,
        };
      }
      const t = rnd(5, 40) / 10, i2 = rnd(4, 80) * 1000, cl = (i2 * t) / 100;
      return {
        q: `A display ad has a CTR of **${f2(t)}%**. How many clicks will it get from **${N(i2)} impressions**?`,
        fields: [relField('Clicks', cl)],
        sol: `CTR = clicks ÷ impressions × 100, so **clicks = CTR × impressions ÷ 100** = ${f2(t)} × ${N(i2)} ÷ 100 = **${N(cl)} clicks**.`,
      };
    },
  });

  K.add('u2-cvr', {
    unit: 2, sec: 'Performance metrics', title: 'Conversion rate',
    gen: () => {
      const visits = rnd(4, 200) * 50, cvr = rnd(5, 120) / 10, conv = Math.max(1, Math.round((visits * cvr) / 100));
      const act = pick(['buy the product', 'sign up for the newsletter', 'fill the enquiry form', 'download the app']);
      const c = (conv / visits) * 100;
      return {
        q: `**${N(visits)} people** visit a website and **${N(conv)}** of them ${act}. What is the conversion rate?`,
        fields: [relField('Conversion rate (%)', c)],
        sol: `A **conversion** is a visitor completing the targeted task (here: ${act}).\n\n**Conversion rate = conversions ÷ total visitors × 100** = ${N(conv)} ÷ ${N(visits)} × 100 = **${f2(c)}%**\n\n(Slide example: 100 visits, 5 buy → 5%.)`,
      };
    },
  });

  K.add('u2-cpc', {
    unit: 2, sec: 'Buying models', title: 'CPC and CPM from a campaign',
    gen: () => {
      const imp = rnd(10, 300) * 1000, clicks = Math.round(imp * rnd(4, 40) / 1000), spend = Math.round(clicks * rnd(20, 300) / 10);
      const cpc = spend / clicks, cpm = (spend / imp) * 1000;
      return {
        q: `A campaign spent **${inr(spend)}**, was shown **${N(imp)} times** and got **${N(clicks)} clicks**. Find the CPC and the CPM.`,
        fields: [relField('CPC (₹ per click)', cpc), relField('CPM (₹ per 1,000 impressions)', cpm)],
        sol: `- **CPC = total cost ÷ clicks** = ${inr(spend)} ÷ ${N(clicks)} = **${inr(cpc)}** (slide: ₹1000 for 100 clicks → ₹10)\n- **CPM (cost per mille) = total cost ÷ impressions × 1000** = ${inr(spend)} ÷ ${N(imp)} × 1000 = **${inr(cpm)}**\n\nCPM is bought for **brand awareness**, CPC/PPC for **website traffic**.`,
      };
    },
  });

  K.add('u2-cpa', {
    unit: 2, sec: 'Buying models', title: 'CPA and CPL',
    gen: () => {
      const leads = rnd(20, 400), spend = Math.round(leads * rnd(50, 800) / 100) * 100, sales = Math.max(2, Math.round(leads * rnd(5, 30) / 100));
      return {
        q: `A lead-generation campaign cost **${inr(spend)}**. It produced **${N(leads)} leads** (filled forms), of which **${N(sales)}** became paying customers. Find the cost per lead (CPL) and the cost per acquisition (CPA, per paying customer).`,
        fields: [relField('CPL (₹)', spend / leads), relField('CPA (₹)', spend / sales)],
        sol: `- **CPL = cost ÷ leads captured** = ${inr(spend)} ÷ ${N(leads)} = **${inr(spend / leads)}**\n- **CPA = cost ÷ conversions (acquisitions)** = ${inr(spend)} ÷ ${N(sales)} = **${inr(spend / sales)}**\n\nCPA ≥ CPL always, because only some leads convert. CPL suits **lead generation**; CPA suits **ROI-focused performance** campaigns.`,
      };
    },
  });

  K.add('u2-roi', {
    unit: 2, sec: 'ROI and ROAS', title: 'ROI and ROAS of an ad campaign',
    gen: () => {
      const spend = rnd(5, 100) * 1000, roas = rnd(5, 60) / 10, rev = Math.round(spend * roas);
      const roi = ((rev - spend) / spend) * 100, rs = rev / spend;
      return {
        q: `A business spent **${inr(spend)}** on ads and earned **${inr(rev)}** in revenue from them. Find the ROI (%) and the ROAS.`,
        fields: [relField('ROI (%)', roi, 0.01, { ph: 'negative allowed' }), relField('ROAS (revenue per ₹1)', rs)],
        sol: `- **ROI = Net profit ÷ Investment × 100** = (${inr(rev)} − ${inr(spend)}) ÷ ${inr(spend)} × 100 = ${inr(rev - spend)} ÷ ${inr(spend)} × 100 = **${f2(roi)}%**${roi < 0 ? ' → **negative: the campaign is losing money**' : ''}\n- **ROAS = Revenue from ads ÷ Ad spend** = ${inr(rev)} ÷ ${inr(spend)} = **${f2(rs)} : 1** (₹${f2(rs)} back for each ₹1)\n\nROI looks at **profit**, ROAS at **revenue**. ROAS > 1 but ROI < 0 is possible once product costs are counted.`,
      };
    },
  });

  K.add('u2-cac', {
    unit: 2, sec: 'CAC and CLV', title: 'CAC, CLV and the CLV : CAC ratio',
    gen: () => {
      const spend = rnd(5, 100) * 10000, cust = rnd(2, 50) * 10;
      const freq = rnd(1, 12), val = rnd(4, 60) * 50, life = rnd(1, 5);
      const cac = spend / cust, clv = freq * val * life, ratio = clv / cac;
      if (ratio < 0.4 || ratio > 12) return K.D['u2-cac'].gen();
      const verdict = ratio >= 3 ? 'Healthy (≥ 3 : 1)' : ratio > 1 ? 'Profitable but thin (1–3 : 1)' : 'Losing money (≤ 1 : 1)';
      return {
        q: `A brand spent **${inr(spend)}** on marketing and sales and won **${N(cust)} new customers**. A typical customer buys **${freq} time${freq > 1 ? 's' : ''} a year**, spends **${inr(val)}** per purchase and stays for **${life} year${life > 1 ? 's' : ''}**. Find CAC, CLV and the CLV : CAC ratio.`,
        fields: [relField('CAC (₹)', cac), relField('CLV (₹)', clv), relField('CLV : CAC (x : 1)', ratio), selField('Verdict', ['Healthy (≥ 3 : 1)', 'Profitable but thin (1–3 : 1)', 'Losing money (≤ 1 : 1)'], verdict)],
        sol: `- **CAC = total cost of acquiring customers ÷ new customers** = ${inr(spend)} ÷ ${N(cust)} = **${inr(cac)}**\n- **CLV = number of purchases × value of purchase × average customer lifespan** = ${freq} × ${inr(val)} × ${life} = **${inr(clv)}**\n- **CLV : CAC** = ${inr(clv)} ÷ ${inr(cac)} = **${f2(ratio)} : 1** → ${verdict}\n\nFrom the slides: CAC should be **less**, CLV should be **more**.`,
      };
    },
  });

  K.add('u2-reach', {
    unit: 2, sec: 'General terms', title: 'Reach, impressions and frequency',
    gen: () => {
      const reach = rnd(5, 200) * 100, freq = rnd(12, 60) / 10, imp = Math.round(reach * freq);
      const mode = pick(['freq', 'imp']);
      if (mode === 'freq') return {
        q: `A Facebook ad was served **${N(imp)} times** to **${N(reach)} unique people**. What are the reach, the impressions and the average frequency?`,
        fields: [intField('Reach', reach), intField('Impressions', imp), relField('Frequency', imp / reach)],
        sol: `- **Reach** = unique people who saw it = **${N(reach)}**\n- **Impressions** = number of times it was displayed = **${N(imp)}**\n- **Frequency = impressions ÷ reach** = ${N(imp)} ÷ ${N(reach)} = **${f2(imp / reach)}** times per person\n\nSlide example: one person served the ad 5 times who clicks once = reach 1, impressions 5 (and 1 click).`,
      };
      const f = rnd(2, 6), cpm = rnd(4, 30) * 10, im = reach * f, cost = (im * cpm) / 1000;
      return {
        q: `A campaign must reach **${N(reach)} people** with an average frequency of **${f}**. How many impressions must be bought, and what will they cost at a CPM of **${inr(cpm)}**?`,
        fields: [intField('Impressions', im), relField('Cost (₹)', cost)],
        sol: `- Frequency = impressions ÷ reach, so **impressions = reach × frequency** = ${N(reach)} × ${f} = **${N(im)}**\n- CPM is the price of 1,000 impressions: **cost = impressions ÷ 1000 × CPM** = ${N(im)} ÷ 1000 × ${inr(cpm)} = **${inr(cost)}**`,
      };
    },
  });
  K.add('u2-email', {
    unit: 2, sec: 'E-mail marketing', title: 'E-mail campaign metrics',
    gen: () => {
      const sent = rnd(4, 100) * 500, bounced = Math.round(sent * rnd(5, 60) / 1000), del = sent - bounced;
      const opens = Math.round(del * rnd(150, 450) / 1000), clicks = Math.max(1, Math.round(opens * rnd(50, 250) / 1000)), unsub = Math.round(del * rnd(1, 8) / 1000);
      return {
        q: `An e-mail campaign was sent to **${N(sent)}** subscribers. **${N(bounced)}** bounced, **${N(opens)}** were opened, **${N(clicks)}** recipients clicked a link and **${N(unsub)}** unsubscribed. Find the delivery rate, open rate, click-through rate and click-to-open rate (all on delivered e-mails where relevant).`,
        fields: [relField('Delivery rate (%)', (del / sent) * 100), relField('Open rate (%)', (opens / del) * 100), relField('CTR (%)', (clicks / del) * 100), relField('Click-to-open rate (%)', (clicks / opens) * 100)],
        sol: `Delivered = sent − bounced = ${N(sent)} − ${N(bounced)} = **${N(del)}**\n\n` + tableMd(['Metric', 'Formula', 'Working', 'Result'], [
          ['Delivery rate', 'delivered ÷ sent × 100', `${N(del)} ÷ ${N(sent)} × 100`, `**${f2((del / sent) * 100)}%**`],
          ['Open rate', 'opens ÷ delivered × 100', `${N(opens)} ÷ ${N(del)} × 100`, `**${f2((opens / del) * 100)}%**`],
          ['CTR', 'clicks ÷ delivered × 100', `${N(clicks)} ÷ ${N(del)} × 100`, `**${f2((clicks / del) * 100)}%**`],
          ['Click-to-open (CTOR)', 'clicks ÷ opens × 100', `${N(clicks)} ÷ ${N(opens)} × 100`, `**${f2((clicks / opens) * 100)}%**`],
          ['Unsubscribe rate', 'unsubscribes ÷ delivered × 100', `${N(unsub)} ÷ ${N(del)} × 100`, `${f2((unsub / del) * 100)}%`],
        ]) + `\n\nOpen rate judges the **subject line**, CTOR judges the **content and CTA**, unsubscribes judge relevance/frequency.`,
      };
    },
  });

  K.add('u2-buy', {
    unit: 2, sec: 'Buying models', title: 'Which buying model is cheaper per conversion?',
    gen: () => {
      const ctr = rnd(4, 30) / 10, cvr = rnd(10, 80) / 10, cpm = rnd(5, 40) * 10;
      const cpc = rnd(20, 200) / 10, cpa = rnd(10, 120) * 10;
      const cpcEq = cpm / (10 * ctr), cpaM = cpm / (10 * ctr * cvr / 100), cpaC = cpc / (cvr / 100);
      const opts = [['CPM', cpaM], ['CPC', cpaC], ['CPA', cpa]];
      const best = opts.reduce((a, b) => (b[1] < a[1] ? b : a));
      if (opts.filter((o) => Math.abs(o[1] - best[1]) / best[1] < 0.03).length > 1) return K.D['u2-buy'].gen();
      return {
        q: `For the same audience an ad network offers: **CPM ${inr(cpm)}**, **CPC ${inr(cpc)}** or **CPA ${inr(cpa)}**. The ad's expected CTR is **${f2(ctr)}%** and **${f2(cvr)}%** of clickers convert. Find the effective cost per conversion under CPM and under CPC, and which model is cheapest per conversion.`,
        fields: [relField('Cost per conversion under CPM (₹)', cpaM), relField('Cost per conversion under CPC (₹)', cpaC), selField('Cheapest per conversion', ['CPM', 'CPC', 'CPA'], best[0])],
        sol: `Work per 1,000 impressions:\n\n- Clicks = 1000 × ${f2(ctr)}% = ${f2(10 * ctr)}; conversions = ${f2(10 * ctr)} × ${f2(cvr)}% = ${f4(10 * ctr * cvr / 100)}\n- **CPM**: pay ${inr(cpm)} per 1,000 impressions → ${inr(cpm)} ÷ ${f4(10 * ctr * cvr / 100)} = **${inr(cpaM)} per conversion** (effective CPC = ${inr(cpcEq)})\n- **CPC**: each conversion needs 1 ÷ ${f2(cvr)}% = ${f2(100 / cvr)} clicks → ${f2(100 / cvr)} × ${inr(cpc)} = **${inr(cpaC)} per conversion**\n- **CPA**: ${inr(cpa)} per conversion, fixed\n\nCheapest: **${best[0]}**. Rule of thumb: with a high CTR and conversion rate, buying impressions (CPM) is cheap; with weak or unknown performance, CPA shifts the risk to the publisher.`,
      };
    },
  });

  K.add('u2-campaign', {
    unit: 2, sec: 'Performance metrics', title: 'Full campaign report (CTR, CPC, conversion rate, CPA, ROAS)',
    gen: () => {
      const imp = rnd(20, 500) * 1000, clicks = Math.round(imp * rnd(5, 40) / 1000), conv = Math.max(3, Math.round(clicks * rnd(10, 50) / 1000));
      const spend = Math.round(clicks * rnd(100, 600) / 10), aov = rnd(6, 50) * 50, rev = conv * aov;
      if (rev / spend < 0.5 || rev / spend > 10) return K.D['u2-campaign'].gen();
      return {
        q: `Campaign report: **${N(imp)} impressions**, **${N(clicks)} clicks**, **${N(conv)} sales** at an average order value of **${inr(aov)}**, total ad spend **${inr(spend)}**. Find CTR, CPC, conversion rate, CPA and ROAS.`,
        fields: [relField('CTR (%)', (clicks / imp) * 100), relField('CPC (₹)', spend / clicks), relField('Conversion rate (%)', (conv / clicks) * 100), relField('CPA (₹)', spend / conv), relField('ROAS', rev / spend)],
        sol: tableMd(['Metric', 'Formula', 'Working', 'Result'], [
          ['CTR', 'clicks ÷ impressions × 100', `${N(clicks)} ÷ ${N(imp)} × 100`, `**${f2((clicks / imp) * 100)}%**`],
          ['CPC', 'spend ÷ clicks', `${inr(spend)} ÷ ${N(clicks)}`, `**${inr(spend / clicks)}**`],
          ['Conversion rate', 'sales ÷ clicks × 100', `${N(conv)} ÷ ${N(clicks)} × 100`, `**${f2((conv / clicks) * 100)}%**`],
          ['CPA', 'spend ÷ sales', `${inr(spend)} ÷ ${N(conv)}`, `**${inr(spend / conv)}**`],
          ['Revenue', 'sales × order value', `${N(conv)} × ${inr(aov)}`, inr(rev)],
          ['ROAS', 'revenue ÷ spend', `${inr(rev)} ÷ ${inr(spend)}`, `**${f2(rev / spend)} : 1**`],
        ]) + `\n\nROI on ad spend = (${inr(rev)} − ${inr(spend)}) ÷ ${inr(spend)} × 100 = ${f2(((rev - spend) / spend) * 100)}%.`,
      };
    },
  });

  K.add('u2-bounce', {
    unit: 2, sec: 'Google Analytics', title: 'Bounce rate and average session duration',
    gen: () => {
      const sessions = rnd(10, 400) * 25, single = Math.round(sessions * rnd(20, 75) / 100), mins = rnd(1, 6), secs = rnd(0, 59);
      const total = sessions * (mins * 60 + secs);
      const br = (single / sessions) * 100;
      return {
        q: `Google Analytics shows **${N(sessions)} sessions** in a week, of which **${N(single)}** viewed only one page and left without interacting. The total time spent across all sessions was **${N(total)} seconds**. Find the bounce rate and the average session duration (seconds).`,
        fields: [relField('Bounce rate (%)', br), relField('Average session duration (s)', total / sessions)],
        sol: `- **Bounce rate = single-page (non-engaged) sessions ÷ total sessions × 100** = ${N(single)} ÷ ${N(sessions)} × 100 = **${f2(br)}%**\n- **Average session duration = total session time ÷ sessions** = ${N(total)} ÷ ${N(sessions)} = **${f2(total / sessions)} s** (= ${mins} min ${secs} s)\n\nIn GA4, engagement rate = 100% − bounce rate. A high bounce rate signals a landing page that does not match the ad or search intent, slow loading, or poor UX.`,
      };
    },
  });
})();
