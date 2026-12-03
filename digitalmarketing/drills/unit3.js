/* Unit 3 drills: Social Media Marketing (engagement rate, Facebook budget & results, A/B testing, follower growth,
   YouTube earnings and YPP eligibility). */
(function () {
  const K = window.LABKIT;
  const { rnd, pick, relField, intField, selField, tableMd } = K;
  const inr = (n) => '₹' + (+(+n).toFixed(2)).toLocaleString('en-IN');
  const N = (n) => (+(+n).toFixed(2)).toLocaleString('en-IN');
  const f2 = (n) => String(+(+n).toFixed(2));

  K.add('u3-engage', {
    unit: 3, sec: 'Analytics & KPIs', title: 'Engagement rate of a post',
    gen: () => {
      const followers = rnd(5, 300) * 100, reach = Math.round(followers * rnd(20, 90) / 100);
      const likes = Math.round(reach * rnd(20, 90) / 1000), comments = Math.round(likes * rnd(3, 15) / 100), shares = Math.round(likes * rnd(2, 12) / 100);
      const eng = likes + comments + shares;
      const plat = pick(['Instagram', 'Facebook', 'LinkedIn']);
      return {
        q: `A ${plat} post from a page with **${N(followers)} followers** reached **${N(reach)} people** and got **${N(likes)} likes**, **${N(comments)} comments** and **${N(shares)} shares**. Find the engagement rate by followers and by reach.`,
        fields: [intField('Total engagements', eng), relField('Engagement rate by followers (%)', (eng / followers) * 100), relField('Engagement rate by reach (%)', (eng / reach) * 100)],
        sol: `- Total engagements = likes + comments + shares = ${N(likes)} + ${N(comments)} + ${N(shares)} = **${N(eng)}**\n- **ER (followers) = engagements ÷ followers × 100** = ${N(eng)} ÷ ${N(followers)} × 100 = **${f2((eng / followers) * 100)}%**\n- **ER (reach) = engagements ÷ reach × 100** = ${N(eng)} ÷ ${N(reach)} × 100 = **${f2((eng / reach) * 100)}%**\n\nER by reach is higher and fairer: it counts only people who actually saw the post. Engagement rate is one of the SMM KPIs with reach, impressions, CTR and conversions.`,
      };
    },
  });

  K.add('u3-fbbudget', {
    unit: 3, sec: 'Facebook Ads: campaign setup & optimisation', title: 'Facebook ad budget, reach and results',
    gen: () => {
      const daily = rnd(4, 60) * 50, days = rnd(5, 30), cpm = rnd(6, 25) * 10, cpr = rnd(8, 120) * 5;
      const total = daily * days, imp = (total / cpm) * 1000, results = total / cpr;
      const goal = pick(['link clicks', 'leads', 'messages', 'purchases']);
      return {
        q: `In Ads Manager an ad set has a **daily budget of ${inr(daily)}** for **${days} days**. The expected CPM is **${inr(cpm)}** and the expected cost per result (${goal}) is **${inr(cpr)}**. Find the total spend, the impressions and the number of results.`,
        fields: [relField('Total spend (₹)', total), relField('Impressions', imp), relField(`Results (${goal})`, results)],
        sol: `- **Total spend = daily budget × days** = ${inr(daily)} × ${days} = **${inr(total)}** (a *lifetime* budget would fix this total and let Facebook pace it)\n- **Impressions = spend ÷ CPM × 1000** = ${inr(total)} ÷ ${inr(cpm)} × 1000 = **${N(imp)}**\n- **Results = spend ÷ cost per result** = ${inr(total)} ÷ ${inr(cpr)} = **${N(results)} ${goal}**\n\nBudget and schedule are set at the **ad set** level (campaign → ad set → ad), unless Advantage campaign budget is switched on at the campaign level.`,
      };
    },
  });

  K.add('u3-abtest', {
    unit: 3, sec: 'Facebook Ads: A/B testing', title: 'A/B test: which ad wins?',
    gen: () => {
      const iA = rnd(5, 50) * 1000, iB = rnd(5, 50) * 1000;
      const cA = Math.round(iA * rnd(5, 40) / 1000), cB = Math.round(iB * rnd(5, 40) / 1000);
      const tA = (cA / iA) * 100, tB = (cB / iB) * 100;
      if (Math.abs(tA - tB) / Math.min(tA, tB) < 0.05) return K.D['u3-abtest'].gen();
      const win = tA > tB ? 'Ad A' : 'Ad B', lift = (Math.abs(tA - tB) / Math.min(tA, tB)) * 100;
      const v = pick([['image', 'video'], ['headline “Flat 30% off”', 'headline “Buy 1 Get 1”'], ['blue CTA button', 'orange CTA button']]);
      return {
        q: `An A/B test changes only one thing: Ad A uses a **${v[0]}**, Ad B a **${v[1]}**. Ad A: **${N(iA)} impressions, ${N(cA)} clicks**. Ad B: **${N(iB)} impressions, ${N(cB)} clicks**. Find each CTR, the winner and the winner's lift over the loser.`,
        fields: [relField('CTR of Ad A (%)', tA), relField('CTR of Ad B (%)', tB), selField('Winner', ['Ad A', 'Ad B'], win), relField('Lift of the winner (%)', lift)],
        sol: `- CTR A = ${N(cA)} ÷ ${N(iA)} × 100 = **${f2(tA)}%**\n- CTR B = ${N(cB)} ÷ ${N(iB)} × 100 = **${f2(tB)}%**\n- Winner: **${win}** (compare rates, not raw clicks, because the impressions differ)\n- **Lift = (winner − loser) ÷ loser × 100** = (${f2(Math.max(tA, tB))} − ${f2(Math.min(tA, tB))}) ÷ ${f2(Math.min(tA, tB))} × 100 = **${f2(lift)}%**\n\nA/B testing compares two versions that differ in **one variable**, shown to similar audiences at the same time with the same budget, and keeps the better one. In a real test also check the sample is large enough to be significant.`,
      };
    },
  });

  K.add('u3-growth', {
    unit: 3, sec: 'Analytics & KPIs', title: 'Follower growth rate',
    gen: () => {
      const start = rnd(10, 500) * 100, months = rnd(1, 6), net = Math.round(start * rnd(2, 40) / 100);
      const end = start + net, g = (net / start) * 100;
      return {
        q: `A brand's Instagram account grew from **${N(start)}** to **${N(end)} followers** in **${months} month${months > 1 ? 's' : ''}**. Find the net new followers, the growth rate for the period and the average net new followers per month.`,
        fields: [intField('Net new followers', net), relField('Growth rate (%)', g), relField('Average per month', net / months)],
        sol: `- Net new followers = ${N(end)} − ${N(start)} = **${N(net)}**\n- **Growth rate = net new followers ÷ starting followers × 100** = ${N(net)} ÷ ${N(start)} × 100 = **${f2(g)}%**\n- Per month = ${N(net)} ÷ ${months} = **${N(net / months)}**\n\nFollower growth is an awareness KPI; pair it with engagement rate, since bought or inactive followers inflate growth without engagement.`,
      };
    },
  });

  K.add('u3-yt', {
    unit: 3, sec: 'YouTube monetization', title: 'YouTube ad earnings and RPM',
    gen: () => {
      const views = rnd(10, 500) * 1000, mon = rnd(30, 70), cpm = rnd(5, 40) * 10, share = 55;
      const mp = (views * mon) / 100, gross = (mp * cpm) / 1000, net = (gross * share) / 100, rpm = (net / views) * 1000;
      return {
        q: `A monetised YouTube video got **${N(views)} views**; **${mon}%** of them showed an ad (monetised playbacks). Advertisers paid a CPM of **${inr(cpm)}** and the creator's revenue share is **55%**. Find the creator's earnings and the RPM.`,
        fields: [relField('Creator earnings (₹)', net), relField('RPM (₹ per 1,000 views)', rpm)],
        sol: `- Monetised playbacks = ${N(views)} × ${mon}% = ${N(mp)}\n- Gross ad revenue = playbacks ÷ 1000 × CPM = ${N(mp)} ÷ 1000 × ${inr(cpm)} = ${inr(gross)}\n- **Creator earnings** = 55% × ${inr(gross)} = **${inr(net)}** (YouTube keeps 45%)\n- **RPM = creator revenue ÷ views × 1000** = ${inr(net)} ÷ ${N(views)} × 1000 = **${inr(rpm)}**\n\nCPM is what the advertiser pays per 1,000 ad impressions; RPM is what the creator earns per 1,000 views after YouTube's share and unmonetised views, so RPM < CPM.`,
      };
    },
  });

  K.add('u3-ypp', {
    unit: 3, sec: 'YouTube monetization', title: 'YouTube Partner Program eligibility',
    gen: () => {
      const subs = pick([rnd(3, 9) * 100, rnd(10, 60) * 100]), hours = pick([rnd(15, 39) * 100, rnd(40, 90) * 100]);
      const ok = subs >= 1000 && hours >= 4000;
      const needH = Math.max(0, 4000 - hours), needS = Math.max(0, 1000 - subs);
      return {
        q: `A channel has **${N(subs)} subscribers** and **${N(hours)} public watch hours** in the last 12 months (no Shorts). Is it eligible for the ad-revenue tier of the YouTube Partner Program? How many more subscribers and watch hours does it need (0 if none)?`,
        fields: [selField('Eligible for ad revenue?', ['Yes', 'No'], ok ? 'Yes' : 'No'), intField('More subscribers needed', needS), intField('More watch hours needed', needH)],
        sol: `Ad-revenue tier needs **1,000 subscribers AND 4,000 valid public watch hours in the last 12 months** (or 1,000 subscribers + 10 million public Shorts views in 90 days).\n\n` + tableMd(['Requirement', 'Needed', 'Has', 'Short by'], [['Subscribers', '1,000', N(subs), N(needS)], ['Watch hours (12 months)', '4,000', N(hours), N(needH)]]) + `\n\n→ **${ok ? 'Eligible' : 'Not yet eligible'}**. ${subs >= 500 ? 'With 500+ subscribers it may already qualify for the lower fan-funding tier (memberships, Super Chat/Thanks, Shopping) if it has 3 uploads in 90 days and 3,000 watch hours.' : ''} Also required: follow monetisation policies, live in an eligible country, a linked AdSense account, 2-Step Verification.`,
      };
    },
  });
})();
