/* Unit 2: Digital Marketing Terminology. Sources: Unit 2 Digital Marketing Terminology (slides), Questions Bank Unit 2, IMAGES.md (funnel, ROI, WhatsApp notes), SYLLABUS.md Unit II; standard textbook knowledge (Ahuja; Ryan & Jones; Kamat & Kamat; Seema Gupta). */
window.CRAM = window.CRAM || [];
window.CRAM.push({
  unit: 2, title: 'Digital Marketing Terminology',
  cheat: [
    ['Impression', 'One display of an ad/content to a user (opportunity to see); one person can generate many'],
    ['Reach', 'Number of UNIQUE people who saw the message (1 person seeing ad 5 times = reach 1, impressions 5)'],
    ['Frequency', 'Impressions ÷ Reach (average times each person saw the ad)'],
    ['Conversion', 'Visitor completes a targeted task: purchase, sign-up, download, call'],
    ['Conversion rate', 'Conversions ÷ Visitors × 100 (5 buyers / 100 visits = 5%)'],
    ['CTR', 'Clicks ÷ Impressions × 100 (5 / 500 = 1%)'],
    ['CPC / PPC', 'Cost ÷ Clicks (1000 / 100 clicks = ₹10); pay per click'],
    ['CPM', 'Cost per 1,000 impressions = Cost ÷ Impressions × 1000'],
    ['CPA', 'Cost ÷ Conversions (cost per acquisition/action)'],
    ['CPL', 'Cost ÷ Leads (cost per lead)'],
    ['CAC', 'Total acquisition spend ÷ New customers acquired (100000 / 10000 = ₹10)'],
    ['CLV', 'Purchases × Value per purchase × Lifespan (1000 × 10 × 1 = 10,000)'],
    ['CAC vs CLV', 'Want CAC LESS and CLV MORE (healthy CLV : CAC about 3 : 1 or higher)'],
    ['ROI', '(Gain − Cost) ÷ Cost × 100 = Net profit ÷ Investment × 100; negative = loss'],
    ['ROAS', 'Revenue ÷ Ad spend (3 means ₹3 revenue per ₹1 spent)'],
    ['Bounce rate', '% of single-page sessions with no interaction'],
    ['A/B testing', 'Compare two versions (A vs B) changing one variable; pick the winner by data'],
    ['Retargeting', 'Show ads to people who already visited the site / showed interest (cookies, pixel)'],
    ['UX', 'Overall experience of a user with a product/site; good UX gives more leads'],
    ['CMS', 'Software to create, manage and optimise web content (WordPress, Drupal, Joomla)'],
    ['Funnel (6 stages)', 'Awareness, Interest, Consideration, Intent, Evaluation, Purchase'],
    ['Buying models', 'CPM, CPC/PPC, CPA, CPL, CPV, Flat rate'],
    ['Open rate (email)', 'Opens ÷ Delivered × 100; CTOR = Clicks ÷ Opens × 100'],
    ['SEO vs SEM', 'SEO = free/organic, slow, long-term; SEM = paid (and SEO), fast, stops when budget stops'],
    ['Search Console / Analytics', 'Console = how Google sees your site (search side); Analytics (GA4) = what users do on it'],
    ['Display ad types (10)', 'Banner, Rich media, Video, Native, Interstitial, Responsive, Lightbox, Retargeting, Pop-up/under, Playable'],
    ['Banner sizes', 'Leaderboard 728×90; Skyscraper 160×600; Medium rectangle 300×250'],
    ['KPI', 'Key Performance Indicator: metric tied to a goal (traffic, engagement, conversion, ROI)'],
    ['WhatsApp marketing', 'About 90% open rate; WhatsApp Business API; broadcast + real-time tracking'],
  ],
  checklist: [
    'Define the term first in one line, then give the formula (if any) in bold.',
    'Always add the worked example with numbers and show the division step and the unit (% or ₹).',
    'Use a table for every comparison (SEO vs SEM, buying models, display terms).',
    'Expand every abbreviation once: CTR, CPC, CPM, CPA, CPL, CPV, CAC, CLV, ROI, KPI, CRM, CMS.',
    'Give a real example (Zomato, Nykaa, Zudio, Amazon) for SMM, email, mobile and display questions.',
    'For the 10 display ad types, name every type with one line and the banner sizes (728x90, 160x600, 300x250).',
    'Say what the metric tells the marketer (relevance, cost efficiency, profit) not just the formula.',
    'Draw a small diagram (funnel, flow) where it fits; label the axes and stages.',
    'Close descriptive answers with advantages / limitations or a one-line conclusion.',
  ],
  topics: [
    { id: 'u2-t-terms', title: '2.1 General terminology: traffic and conversion', cards: [
      { id: 'u2-impression', kind: 'def', q: 'What is an impression in digital marketing?',
        a: `An **impression** is one instance of an ad or piece of content being **displayed** to a user. It counts the **opportunities** people have to **view** your campaign, not whether they noticed or clicked it.

- Slide analogy: impressions = how many times people **passed a hoarding (sign)**, not how many read it.
- Counted every time the ad **loads**, so one person can create **many** impressions.
- Impressions are the base of **CTR** and the unit billed in **CPM** (cost per 1,000 impressions).`,
        keys: ['displayed', 'opportunities to view', 'not unique', 'CTR', 'CPM', 'hoarding'],
        tip: 'Impression = the ad was shown, not necessarily seen.' },
      { id: 'u2-conversion', kind: 'def', q: 'What is a conversion? Give examples.',
        a: `A **conversion** occurs when a website visitor completes a **targeted (desired) task**.

- **Macro conversions:** a **purchase**, a **sign-up**, a booking, a form submitted.
- **Micro conversions:** newsletter subscription, brochure/app **download**, add to cart, a phone call.
- The marketer decides what counts as a conversion for the **campaign goal** and tracks it with **goal/conversion tracking** (e.g. in GA4).
- Conversions feed **conversion rate**, **CPA** and **ROI**.`,
        keys: ['targeted task', 'purchase', 'sign-up', 'macro', 'micro', 'conversion tracking'],
        tip: 'Conversion = the visitor did what you wanted.' },
      { id: 'u2-cvr', kind: 'formula', q: 'What is Conversion Rate? Give the formula and the slide example.',
        a: `**Conversion rate** is the **percentage** of users who complete the **desired action** out of the **total visitors**.

**Conversion rate = Conversions ÷ Total visitors × 100**

**Example (slide):** 100 visits to a website and 5 persons buy → 5 ÷ 100 × 100 = **5%**.

- A higher rate means the page, offer and traffic quality are **good**.
- Improve it with **A/B testing**, a clear **call to action (CTA)**, faster pages and better **UX**.`,
        keys: ['percentage', 'conversions', 'total visitors', '× 100', '5%', 'CTA'],
        tip: 'Buyers over Visitors, times 100.', viz: 'metrics', drill: 'u2-cvr',
        dg: [{ type: 'funnel', stages: [{ t: 'Visitors', v: '100' }, { t: 'Buyers', v: '5' }], hl: [1], caption: 'Fig 2.1: 5 of 100 visitors convert, conversion rate = 5%' }] },
      { id: 'u2-acquisition', kind: 'def', q: 'What is Customer Acquisition? How does it differ from retention?',
        a: `**Customer acquisition** is the process of bringing **new customers** in through **targeted marketing**, **sales funnels** and **value-driven outreach**.

| Point | Acquisition | Retention |
|---|---|---|
| Who | **New** customers | **Existing** buyers |
| Aim | First purchase | **Repeat** purchase, loyalty |
| Cost | Usually **higher** (CAC) | Usually **lower** |

**Slide example:** 100 customers of whom **50 are buyers**. For a **new product**, counting how many of those 50 buyers buy again is **retention** (the slide wrongly says "Retain" for acquisition).`,
        keys: ['new customers', 'targeted marketing', 'sales funnel', 'retention', 'repeat purchase', 'CAC'],
        tip: 'Acquire = new faces; retain = same faces again.' },
      { id: 'u2-cac', kind: 'numerical', q: 'What is Customer Acquisition Cost (CAC)? Solve CAC = 100000 / 10000.',
        a: `**Customer Acquisition Cost (CAC)** measures the **cost of acquiring one new customer**.

**CAC = Total sales and marketing spend ÷ Number of new customers acquired**

**Slide example:** spend ₹**1,00,000**, new customers **10,000**
CAC = 100000 ÷ 10000 = **₹10 per customer**.

- Include **ad spend, salaries, tools, agency fees** in the spend.
- Compare CAC with **CLV**: CAC must be **well below** CLV for the business to be **profitable**.`,
        keys: ['cost of acquiring', 'total spend', 'new customers', '100000 ÷ 10000', '₹10', 'CLV'],
        tip: 'CAC = money spent ÷ customers won.', drill: 'u2-cac', viz: 'clv' },
      { id: 'u2-burn-profit', kind: 'numerical', q: 'Solve the slide problem: 100 persons = 1000 burn; 30 buyers × 100. Find the CAC and profit.',
        a: `The slide data: spend ("burn") **₹1,000** reaches **100 persons**; **30** of them buy, each purchase worth **₹100** (assumed to be revenue).

1. **Revenue** = 30 × 100 = **₹3,000**
2. **Profit** = Revenue − Spend = 3000 − 1000 = **₹2,000**
3. **CAC** = 1000 ÷ 30 = **₹33.33** per buyer
4. **Conversion rate** = 30 ÷ 100 = **30%**
5. **ROI** = 2000 ÷ 1000 × 100 = **200%**

If ₹100 is **margin** instead of revenue the profit is the same arithmetic on margin; state your assumption in the exam.`,
        keys: ['revenue', '3000', 'profit', '2000', '33.33', 'ROI', '200%'],
        tip: 'Profit = buyers × price − burn.' },
      { id: 'u2-clv', kind: 'formula', q: 'What is Customer Lifetime Value (CLV)? Give the formula and solve 1000 × 10 × 1.',
        a: `**Customer Lifetime Value (CLV)** is the **total revenue or profit** a customer generates over the **entire relationship** with the business.

**CLV = Number of purchases × Value of purchase × Average customer lifespan**

**Slide example:** 1000 × 10 × 1 = **10,000**
(read as: 1000 = value of each purchase, 10 = purchases per year, 1 = lifespan in years → **₹10,000**).

- Use **profit** value (margin) instead of revenue for a truer CLV.
- Used to decide **how much** you can afford to spend on **acquisition** and which customers to **retain**.`,
        keys: ['total revenue or profit', 'purchases', 'value of purchase', 'customer lifespan', '10,000', 'acquisition'],
        tip: 'CLV = how many buys × how big × how long.', viz: 'clv' },
      { id: 'u2-cac-clv', kind: 'concept', q: 'In terms of CAC and CLV, which should be less and which more? Explain.',
        a: `**CAC should be LESS and CLV should be MORE.**

| Metric | Desired | Reason |
|---|---|---|
| **CAC** | **Low** | Each new customer costs little |
| **CLV** | **High** | Each customer yields a lot over time |

- Healthy rule of thumb: **CLV : CAC ≥ 3 : 1**; below **1 : 1** the business loses money on each customer.
- Slide numbers: CLV 10,000 ÷ CAC 10 = **1000 : 1** (illustrative, far above 3 : 1).
- Lower CAC via **better targeting, SEO, referrals**; raise CLV via **upsell, loyalty, retention** and email.`,
        keys: ['CAC less', 'CLV more', '3 : 1', 'profitable', 'retention', 'targeting'],
        tip: 'Cheap to get, rich to keep.', viz: 'clv',
        dg: [{ type: 'bars', items: [['CAC', 10], ['CLV / 100', 100]], unit: '₹ (CLV scaled ÷100)', hl: [1], caption: 'Fig 2.2: CAC small, CLV large (slide values 10 and 10,000; CLV scaled)' }] },
      { id: 'u2-ctr', kind: 'formula', q: 'What is Click-Through Rate (CTR)? Give its formula and solve 5 / 500.',
        a: `**CTR** is the **percentage** of people who **view** an ad or page and then **click** the ad.

**CTR = Total measured clicks ÷ Total measured ad impressions × 100**

**Slide example:** 5 ÷ 500 × 100 = **1%**.

- High CTR means the ad **creative and copy** are **relevant**.
- In Google Ads, higher CTR improves **Quality Score** and lowers **CPC**.
- CTR is not conversion rate: it stops at the **click**.`,
        keys: ['percentage', 'clicks', 'impressions', '× 100', '1%', 'Quality Score'],
        tip: 'CTR = Clicks over Total Reads (impressions).', viz: 'metrics', drill: 'u2-ctr' },
      { id: 'u2-abtest', kind: 'method', q: 'What is A/B testing? Explain how it is done.',
        a: `**A/B testing** compares **two versions** of an email, web page, ad or other asset to see **which performs better**.

1. Pick **one variable** (headline, image, CTA colour, subject line).
2. Make **version A (control)** and **version B (variant)**.
3. **Split** the audience randomly and equally.
4. Run both **at the same time** for enough traffic.
5. Compare the **metric** (CTR, conversion rate) and check it is **statistically significant**.
6. **Roll out** the winner and test the next variable.

Change **only one thing** at a time, otherwise you cannot tell what caused the difference.`,
        keys: ['two versions', 'one variable', 'control', 'split audience', 'statistically significant', 'winner'],
        tip: 'A vs B, one change, let data decide.',
        dg: [{ type: 'steps', items: [{ t: 'One variable' }, { t: 'Make A and B' }, { t: 'Split audience' }, { t: 'Run together' }, { t: 'Compare metric' }, { t: 'Roll out winner' }], perRow: 3, hl: [5], caption: 'Fig 2.3: A/B testing steps' }] },
      { id: 'u2-cpc', kind: 'formula', q: 'What is CPC? Give the formula and solve 1000 / 100.',
        a: `**Cost per Click (CPC)** is the **amount an advertiser pays for each click** on the ad.

**CPC = Total ad cost ÷ Number of clicks**

**Slide example:** ₹1000 spent for 100 clicks → 1000 ÷ 100 = **₹10 per click**.

- Under **PPC** you pay **only when** someone clicks.
- In Google Ads actual CPC depends on the **auction**, **bid** and **Quality Score**.
- **CPM** (cost per 1,000 impressions) = Cost ÷ Impressions × 1000.`,
        keys: ['amount paid per click', 'total cost ÷ clicks', '₹10', 'PPC', 'auction', 'CPM'],
        tip: 'CPC = Cost over Clicks.', viz: 'metrics', drill: 'u2-cpc' },
      { id: 'u2-ux', kind: 'def', q: 'What is UX (User Experience) and why does it matter in digital marketing?',
        a: `**User Experience (UX)** is the **overall experience** a user has when interacting with a **product, website or service**.

- Elements: **easy navigation**, **fast loading**, **mobile-friendly** design, clear **content**, simple **checkout**, accessibility.
- Slide point: **better UX gets more leads** (and a higher **conversion rate**).
- Poor UX raises **bounce rate** and hurts **SEO** rankings.
- UX is improved with **A/B testing**, heatmaps and user feedback.`,
        keys: ['overall experience', 'navigation', 'fast loading', 'mobile-friendly', 'more leads', 'bounce rate'],
        tip: 'Better UX, better conversion.' },
      { id: 'u2-retargeting', kind: 'concept', q: 'What is retargeting (remarketing)? How does it work?',
        a: `**Retargeting** displays ads to users who have **previously visited a website** or **shown interest** in a product or service.

1. A **pixel/cookie** tags the visitor on the website.
2. The visitor leaves **without converting**.
3. The visitor sees your **ads** on other sites, apps, YouTube, social media.
4. They **return** and convert.

- Typical use: **abandoned cart** reminders, product-viewed ads.
- Gives a **higher conversion rate** because the audience is already **warm**.
- Limit with a **frequency cap** and respect **privacy / consent** rules.`,
        keys: ['previously visited', 'shown interest', 'pixel', 'cookie', 'abandoned cart', 'frequency cap'],
        tip: 'Retarget = chase the warm leads.',
        dg: [{ type: 'cycle', items: ['Visit site', 'Leave without buying', 'See your ads', 'Return', 'Convert'], center: 'Retargeting', caption: 'Fig 2.4: Retargeting loop' }] },
      { id: 'u2-cms', kind: 'def', q: 'What is a CMS (Content Management System)? Give its benefits.',
        a: `A **Content Management System (CMS)** is a **software platform** that lets businesses **create, manage and optimise digital content** without coding.

- **Examples:** **WordPress**, Drupal, Joomla, Shopify (e-commerce).
- **Benefits:** easy **collaboration** among team members, simple creation and editing of **web pages and blog posts**, **SEO plug-ins**, **templates**, user roles for the **administrator**, **scheduling**.
- Slide word-cloud: network, website, content, data, administrator, analysis, open-source, target.`,
        keys: ['software platform', 'create manage optimise', 'WordPress', 'collaboration', 'blog', 'administrator'],
        tip: 'CMS = WordPress-type content control panel.' },
      { id: 'u2-roi', kind: 'formula', q: 'What is Return on Investment (ROI)? Give the formula and an example.',
        a: `**ROI** measures **how much profit** you made from ads compared with **how much you spent**. It is shown as a **percentage or ratio**.

**ROI = Net profit ÷ Investment × 100 = (Gain − Cost) ÷ Cost × 100**

**Example:** spend ₹50,000, revenue ₹1,50,000 → net profit 1,00,000 → ROI = 100000 ÷ 50000 × 100 = **200%**.

- **Negative ROI** means the activity is **losing money**.
- The result varies with what you count as **gains and costs**.
- **ROAS = Revenue ÷ Ad spend** = 150000 ÷ 50000 = **3**.`,
        keys: ['net profit', 'investment', '× 100', '200%', 'negative ROI', 'ROAS'],
        tip: 'ROI = Profit over what you Put in.', viz: 'metrics', drill: 'u2-roi' },
      { id: 'u2-reach-impr', kind: 'compare', q: 'Distinguish between Reach and Impressions (and define frequency).',
        a: `| Point | Reach | Impressions |
|---|---|---|
| Meaning | **Unique people** who see the message | **Total times** the ad was displayed |
| Counts repeats? | **No** | **Yes** |
| Relationship | Reach ≤ impressions | Impressions = Reach × Frequency |

**Slide example:** one person is served the ad **5 times** and clicks **once** → **reach = 1**, **impressions = 5**.

**Frequency = Impressions ÷ Reach**. Example: 1000 people, 4000 impressions → frequency **4**.`,
        keys: ['unique people', 'total times displayed', 'reach 1', 'impressions 5', 'frequency', '÷ reach'],
        tip: 'Reach counts heads; impressions count views.', drill: 'u2-reach',
        dg: [{ type: 'bars', items: [['Reach', 1], ['Impressions', 5]], unit: '', hl: [1], caption: 'Fig 2.5: One person, ad shown 5 times (slide example)' }] },
      { id: 'u2-bounce', kind: 'formula', q: 'Define bounce rate and average session duration with examples.',
        a: `**Bounce rate** is the **percentage of sessions** in which a visitor views **one page** and leaves without interacting.

**Bounce rate = Single-page sessions ÷ Total sessions × 100**
Example: 400 of 1000 sessions bounce → **40%**.

**Average session duration = Total session time ÷ Number of sessions**
Example: 120,000 seconds over 1000 sessions → **120 s = 2 minutes**.

- High bounce rate suggests **irrelevant traffic**, **slow page** or poor **UX**.
- In **GA4**, the engagement-based metric **engagement rate** replaces the old bounce definition.`,
        keys: ['single-page sessions', 'total sessions', '40%', 'average session duration', '2 minutes', 'engagement rate'],
        tip: 'Bounce = came, saw one page, left.', drill: 'u2-bounce' },
      { id: 'u2-cpa-cpl', kind: 'formula', q: 'Define CPA and CPL with formulas and examples. Also what is a lead?',
        a: `A **lead** is a **potential customer** who has shared contact details (form, call, sign-up).

**CPL (cost per lead) = Total cost ÷ Leads**
Example: ₹20,000 for 400 leads → **₹50 per lead**.

**CPA (cost per acquisition/action) = Total cost ÷ Conversions**
Example: ₹20,000 for 100 sales → **₹200 per acquisition**.

- CPL suits **lead generation**; CPA suits **sales-focused** performance ads.
- CPA is always **≥ CPL** (not every lead buys).`,
        keys: ['lead', 'cost per lead', 'cost ÷ leads', 'cost per acquisition', '₹50', '₹200'],
        tip: 'Lead is a lead; acquisition is a sale.', viz: 'metrics', drill: 'u2-cpa' },
      { id: 'u2-kpi-list', kind: 'list', q: 'List the key terms of digital marketing performance by category (traffic, engagement, performance).',
        a: `Metrics are grouped (Unit 1 summary) as:

1. **Traffic:** visits/sessions, unique visitors, page views, traffic sources, impressions, reach.
2. **Engagement:** **engagement rate**, **average session duration**, **average page depth**, **bounce rate**.
3. **Performance:** **conversion rate**, **CTR**, **CPL**, **CPC**, **CPA**, **ROI**.

Together they show how many people **arrive**, how much they **engage** and how well the money **converts**.`,
        keys: ['traffic', 'engagement', 'performance', 'bounce rate', 'conversion rate', 'ROI'],
        tip: 'Traffic, Engagement, Performance.' },
    ] },
    { id: 'u2-t-funnel', title: '2.2 The marketing funnel (B2C and B2B)', cards: [
      { id: 'u2-funnel', kind: 'process', q: 'Explain the Marketing Funnel for B2C and B2B customers (6 stages).',
        a: `The **marketing funnel** shows the buyer's path from **awareness** to **purchase**; people drop off at each stage so it narrows.

| Stage | B2C | B2B |
|---|---|---|
| **Awareness** | Search for information | Search for information |
| **Interest** | Learn about products | Examine specific products and reviews |
| **Consideration** | Read reviews, compare products | Share research with stakeholders |
| **Intent** | Put product in cart | Get a product demo |
| **Evaluation** | Review cart and check out | Receive contract proposal |
| **Purchase** | Sale is completed | Sale is completed |

B2B is **longer**, with **many decision makers**; B2C is faster and often **emotional**.`,
        keys: ['Awareness', 'Interest', 'Consideration', 'Intent', 'Evaluation', 'Purchase', 'demo', 'stakeholders'],
        tip: 'A-I-C-I-E-P: Awareness, Interest, Consideration, Intent, Evaluation, Purchase.', viz: 'funnel',
        dg: [{ type: 'funnel', left: 'B2C', right: 'B2B', stages: [
          { t: 'Awareness', l: 'search for information', r: 'search for information' },
          { t: 'Interest', l: 'learn about products', r: 'examine products, reviews' },
          { t: 'Consideration', l: 'read reviews, compare', r: 'share research with stakeholders' },
          { t: 'Intent', l: 'put product in cart', r: 'get product demo' },
          { t: 'Evaluation', l: 'review cart, check out', r: 'receive contract proposal' },
          { t: 'Purchase', l: 'sale completed', r: 'sale completed' }], caption: 'Fig 2.6: Marketing funnel, B2C and B2B' }] },
      { id: 'u2-funnel-calc', kind: 'numerical', q: 'A site has 10,000 visitors, 2,000 add to cart, 500 reach checkout and 250 buy. Find stage conversion and overall conversion.',
        a: `Stage conversion = next stage ÷ previous stage × 100.

| Stage | Count | Conversion from previous |
|---|---|---|
| Visitors | 10,000 | - |
| Add to cart | 2,000 | 2000 ÷ 10000 = **20%** |
| Checkout | 500 | 500 ÷ 2000 = **25%** |
| Purchase | 250 | 250 ÷ 500 = **50%** |

**Overall conversion rate** = 250 ÷ 10,000 × 100 = **2.5%**.

The **biggest leak** is visitors to cart (80% lost): fix with better product pages, UX and **retargeting**.`,
        keys: ['20%', '25%', '50%', '2.5%', 'drop-off', 'retargeting'],
        tip: 'Funnel maths: divide by the stage before.', viz: 'funnel',
        dg: [{ type: 'funnel', stages: [{ t: 'Visitors', v: '10,000' }, { t: 'Add to cart', v: '2,000' }, { t: 'Checkout', v: '500' }, { t: 'Purchase', v: '250' }], hl: [3], caption: 'Fig 2.7: Funnel counts (illustrative)' }] },
    ] },
    { id: 'u2-t-ppc', title: '2.3 PPC and online marketing through social media', cards: [
      { id: 'u2-ppc', kind: 'concept', q: 'What is Pay-Per-Click (PPC) advertising? How does it work?',
        a: `**PPC** is a model where the advertiser **pays only when a user clicks** the ad.

1. Advertiser picks **keywords/audience** and sets a **bid** and **daily budget**.
2. When a user searches, an **auction** runs.
3. **Ad Rank = Bid × Quality Score** (expected CTR, ad relevance, landing page experience) decides **position**.
4. User clicks → advertiser pays the **CPC** (usually less than the max bid).

- **Platforms:** **Google Ads** (search), Microsoft Ads, Meta, LinkedIn.
- **Pros:** **instant** traffic, **targeted**, **measurable**. **Cons:** costs **stop** when budget stops; competitive keywords are **expensive**.`,
        keys: ['pays only when clicked', 'auction', 'bid', 'Quality Score', 'Ad Rank', 'Google Ads', 'budget'],
        tip: 'Ad Rank = Bid × Quality.', viz: 'metrics',
        dg: [{ type: 'steps', items: [{ t: 'Choose keywords' }, { t: 'Set bid and budget' }, { t: 'Auction' }, { t: 'Ad shown' }, { t: 'Click, pay CPC' }], perRow: 5, caption: 'Fig 2.8: PPC flow' }] },
      { id: 'u2-online-social', kind: 'concept', q: 'How is online marketing done through social media? What are paid and organic approaches?',
        a: `Businesses reach customers on **Facebook, Instagram, YouTube, LinkedIn, X (formerly Twitter)** in two ways.

| Approach | What | Example |
|---|---|---|
| **Organic** | Free **posts, reels, stories**, community replies | Brand page content calendar |
| **Paid** | **Ads** charged by **CPM/CPC/CPV** | Meta Ads Manager campaign |
| **Influencer** | Creators promote the brand | Product review reels |

- Paid social supports **precise targeting** by age, interest, location and **retargeting**.
- Social ads are billed with the same **buying models** (CPM, CPC, CPA) and measured with **CTR, CPA, ROI**.`,
        keys: ['organic', 'paid', 'influencer', 'targeting', 'Meta Ads Manager', 'CPM', 'CTR'],
        tip: 'Organic earns attention; paid buys it.' },
    ] },
    { id: 'u2-t-smm', title: '2.4 Social Media Marketing overview', cards: [
      { id: 'u2-smm-def', kind: 'concept', q: 'What is Social Media Marketing (SMM)? State its goals, platforms and benefits.',
        a: `**Social Media Marketing (SMM)** is using **social platforms** to **promote products, build brand and engage customers**.

- **Platforms:** **Facebook, Instagram, YouTube, LinkedIn, X (formerly Twitter), Pinterest, WhatsApp**.
- **Goals:** brand **awareness**, **engagement**, **leads**, **sales**, customer **service**, community.
- **Activities:** content creation, scheduling, **paid ads**, **influencers**, social listening, analytics.
- **Benefits:** **low cost**, **two-way** communication, **precise targeting**, viral reach, measurable.
- **Metrics:** reach, **engagement rate**, followers growth, CTR, conversions.`,
        keys: ['social platforms', 'awareness', 'engagement', 'paid ads', 'influencers', 'engagement rate', 'two-way'],
        tip: 'SMM = Attract, Engage, Convert on social.',
        dg: [{ type: 'hub', center: 'SMM', items: ['Content', 'Paid ads', 'Influencers', 'Community', 'Listening', 'Analytics'], sub: ['posts, reels', 'targeted ads', 'creators', 'replies, groups', 'brand mentions', 'reach, engagement'], caption: 'Fig 2.9: Components of social media marketing' }] },
      { id: 'u2-smm-example', kind: 'example', q: 'Give a real SMM example (Zomato) and explain what makes it work.',
        a: `**Zomato** (Indian food-delivery brand) is known for **witty, relatable, trend-based posts** on **X (formerly Twitter)** and **Instagram**.

- **Strategy:** **humorous** content tied to current memes and festivals; quick **replies** to users.
- **Execution:** frequent short **posts/reels**, **notification copy** with wordplay, **paid ads** for offers.
- **Why it works:** **brand voice**, **engagement** and high **shareability** build **awareness** at low cost.
- **Takeaway:** consistent tone + real-time interaction = **organic reach**.

(General practice; no statistics are claimed.)`,
        keys: ['Zomato', 'humorous', 'brand voice', 'engagement', 'organic reach', 'real-time'],
        tip: 'Voice + speed = social success.' },
    ] },
    { id: 'u2-t-google', title: '2.5 Google Webmaster (Search Console) and Analytics', cards: [
      { id: 'u2-gsc', kind: 'platform', q: 'What is Google Webmaster Tools (Google Search Console)? What can you do with it?',
        a: `**Google Webmaster Tools** was renamed **Google Search Console (GSC)** in 2015: a **free** tool that shows how **Google sees and ranks** your website in search.

1. **Verify** ownership (DNS / HTML tag / file).
2. **Submit sitemap** so pages are crawled and indexed.
3. **Performance report:** **clicks, impressions, CTR, average position**, top queries and pages.
4. **Coverage / Pages** and **URL inspection:** indexing status, errors.
5. **Mobile usability, Core Web Vitals**, manual actions, security issues.
6. View **backlinks (links report)**.

Use it to find and fix **crawl errors** and improve **SEO**.`,
        keys: ['Search Console', 'verify ownership', 'sitemap', 'clicks impressions CTR position', 'indexing', 'crawl errors', 'free'],
        tip: 'Console = How Google sees you.',
        dg: [{ type: 'steps', items: [{ t: 'Verify site' }, { t: 'Submit sitemap' }, { t: 'Check performance' }, { t: 'Fix errors' }], perRow: 4, caption: 'Fig 2.10: Using Search Console' }] },
      { id: 'u2-ga', kind: 'platform', q: 'What is Google Analytics? List its main reports and metrics.',
        a: `**Google Analytics (now GA4)** is a **free** tool that tracks **what visitors do** on your website/app.

- **Setup:** create a property, add the **tracking tag** (gtag/GTM) to the site.
- **Reports:** **Acquisition** (where users come from: organic, paid, social, direct, email), **Engagement** (pages, events), **Monetisation**, **Retention**, **Demographics**, **Real-time**.
- **Metrics:** **users, sessions, bounce/engagement rate, average session duration, conversions, revenue**.
- **Goals/conversions:** define a purchase or sign-up as a **conversion**.
- Link with **Google Ads** and **Search Console** for full view.`,
        keys: ['GA4', 'tracking tag', 'Acquisition', 'sessions', 'engagement rate', 'conversions', 'real-time'],
        tip: 'Analytics = What users do.', viz: 'utm', drill: 'u2-bounce' },
      { id: 'u2-gsc-ga', kind: 'compare', q: 'Compare Google Search Console and Google Analytics.',
        a: `| Point | Search Console | Analytics (GA4) |
|---|---|---|
| Focus | **Before** the click: how Google sees the site | **After** the click: how users behave |
| Data | Queries, **impressions, CTR, position**, indexing | **Sessions, engagement, conversions** |
| Setup | Verify ownership | Install tracking tag |
| Fixes | **Crawl errors**, sitemaps | **UX / funnel** problems |

Use both together.`,
        keys: ['before the click', 'after the click', 'queries', 'sessions', 'indexing', 'tracking tag'],
        tip: 'Console = search side; Analytics = site side.' },
      { id: 'u2-utm', kind: 'method', q: 'What are UTM parameters? How do you tag a campaign link?',
        a: `**UTM parameters** are tags added to a URL so **Google Analytics** can tell **which campaign or channel** brought the visitor.

| Parameter | Meaning | Example |
|---|---|---|
| **utm_source** | Where from | newsletter |
| **utm_medium** | Channel type | email |
| **utm_campaign** | Campaign name | diwali_sale |
| utm_term / utm_content | Keyword / ad variant | optional |

Example: \`example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=diwali_sale\`.

Use **consistent lowercase** names so reports do not split.`,
        keys: ['utm_source', 'utm_medium', 'utm_campaign', 'Google Analytics', 'tracking', 'consistent'],
        tip: 'Source, Medium, Campaign.', viz: 'utm' },
    ] },
    { id: 'u2-t-email', title: '2.6 E-mail marketing', cards: [
      { id: 'u2-email-def', kind: 'def', q: 'What is e-mail marketing? Explain types, advantages and limitations.',
        a: `**E-mail marketing** is sending **commercial messages to a list of subscribers** by email to **promote, inform and build relationships**.

- **Types:** **newsletters**, **promotional** offers, **transactional** (order confirmation), **welcome / onboarding**, **abandoned-cart** and **re-engagement** emails.
- **Advantages:** **low cost**, **high ROI**, **direct** and **personalised**, easy to **measure** and **automate**.
- **Limitations:** **spam filters**, **unsubscribes**, needs **permission** (opt-in), design must suit many devices.
- Tools: **Mailchimp**, Sendinblue, HubSpot.`,
        keys: ['subscribers', 'newsletter', 'promotional', 'transactional', 'opt-in', 'spam', 'Mailchimp'],
        tip: 'Email = cheap, direct, permission-based.' },
      { id: 'u2-email-metrics', kind: 'numerical', q: 'Define email metrics: delivery rate, open rate, CTR, CTOR. Solve for 10,000 sent, 200 bounced, 2,450 opens, 490 clicks.',
        a: `Delivered = 10,000 − 200 = **9,800**.

| Metric | Formula | Result |
|---|---|---|
| **Delivery rate** | Delivered ÷ Sent × 100 | 9800 ÷ 10000 = **98%** |
| **Open rate** | Opens ÷ Delivered × 100 | 2450 ÷ 9800 = **25%** |
| **CTR** | Clicks ÷ Delivered × 100 | 490 ÷ 9800 = **5%** |
| **CTOR** | Clicks ÷ Opens × 100 | 490 ÷ 2450 = **20%** |

**CTOR** judges the **content** of the email; **open rate** judges the **subject line and sender**.`,
        keys: ['delivery rate', '98%', 'open rate', '25%', 'CTR', '5%', 'CTOR', '20%'],
        tip: 'Delivered first, then opens, then clicks.', drill: 'u2-email' },
      { id: 'u2-email-process', kind: 'method', q: 'How do you run an effective e-mail marketing campaign?',
        a: `1. Set a **goal** (sales, leads, retention).
2. Build a **permission-based list** (opt-in forms, no purchased lists).
3. **Segment** by behaviour, location, purchase history.
4. Write a clear **subject line**, **personalised** content and one **CTA**.
5. Make it **mobile-responsive**; include **unsubscribe** link (legal requirement).
6. **A/B test** subject lines and send times.
7. **Automate** flows (welcome, cart recovery) and **measure** open rate, CTR, conversions.`,
        keys: ['goal', 'opt-in', 'segment', 'subject line', 'CTA', 'unsubscribe', 'A/B test'],
        tip: 'List, Segment, Write, Test, Measure.',
        dg: [{ type: 'steps', items: [{ t: 'Goal' }, { t: 'Opt-in list' }, { t: 'Segment' }, { t: 'Write + CTA' }, { t: 'A/B test' }, { t: 'Automate, measure' }], perRow: 3, caption: 'Fig 2.11: E-mail campaign process' }] },
    ] },
    { id: 'u2-t-mobile', title: '2.7 Mobile marketing and WhatsApp marketing', cards: [
      { id: 'u2-mobile-def', kind: 'concept', q: 'What is mobile marketing? Explain its main forms.',
        a: `**Mobile marketing** promotes products to people on **smartphones and tablets** through channels they use.

| Form | Description |
|---|---|
| **SMS / MMS** | Text offers, OTP, alerts |
| **In-app ads** | Banner/video inside apps |
| **Mobile web / responsive** | Mobile-friendly sites |
| **Push notifications** | App alerts |
| **QR codes** | Scan to open offer |
| **Messaging apps** | **WhatsApp** Business |
| **Location-based** | Geo-targeted offers |

Its power: **personal, always with the user, location aware**. Design must be **mobile-first**.`,
        keys: ['smartphones', 'SMS', 'in-app ads', 'push notifications', 'QR codes', 'WhatsApp', 'location-based'],
        tip: 'Mobile = personal, local, instant.',
        dg: [{ type: 'hub', center: 'Mobile marketing', items: ['SMS', 'In-app ads', 'Push', 'QR codes', 'WhatsApp', 'Location'], caption: 'Fig 2.12: Mobile marketing channels' }] },
      { id: 'u2-whatsapp', kind: 'concept', q: 'Write short notes on WhatsApp marketing: why use it and which tools.',
        a: `**WhatsApp marketing** uses **WhatsApp Business** to reach customers directly.

- **Why:** about **90% open rate** (class notes), personal, instant, high trust.
- **Tools:** **WhatsApp Business API** and platforms such as **AiSensy** for **broadcasts**, automation and **real-time tracking**.
- **Weekly planner (dashboard):** educational **tips**, customer **reviews**, **offer reminders**, **polls**, fun **engagement**.
- **Features:** 1) **broadcast** to many contacts, 2) **real-time tracking** of delivery/reads.
- Needs customer **opt-in** to avoid spam.`,
        keys: ['WhatsApp Business API', '90% open rate', 'AiSensy', 'broadcast', 'real-time tracking', 'weekly planner', 'opt-in'],
        tip: 'Broadcast + track + opt-in.' },
      { id: 'u2-whatsapp-uses', kind: 'example', q: 'Give WhatsApp marketing use cases: clothing shop, Zudio, hospital, dental clinic, school.',
        a: `| Business | Use |
|---|---|
| **Clothing shop** | **New collection** alerts + **VIP broadcast** offers: take the customer's **number** → send **coupon code** → give **10% discount** → we **receive the data** |
| **Zudio** | Sends **WhatsApp invoice**; sends **video** with a "Buy Now" button |
| **Hospital** | **Automated appointments**, **health tips**, reception **data collection**, weekly tips |
| **Dental clinic** | Avoidance → **1 free check-up**; **day 1 to 5 recall** reminders |
| **School** | **Admission strategy** and **weekly update** broadcasts |`,
        keys: ['VIP broadcast', 'coupon code', '10% discount', 'WhatsApp invoice', 'automated appointments', 'recall', 'admission'],
        tip: 'Coupon, invoice, appointment, recall, update.' },
    ] },
    { id: 'u2-t-display', title: '2.8 Display advertising', cards: [
      { id: 'u2-display-def', kind: 'concept', q: 'What is display advertising? How does it work?',
        a: `**Display advertising** is online advertising that uses **visual ads (images, videos, banners)** on **websites, apps or social media**.

1. Advertiser creates the **ad creative** and sets **audience, placement and budget**.
2. Ads run through an **ad network** (e.g. **Google Display Network**) or **programmatic** platforms using **real-time bidding (RTB)**.
3. **Publishers** show the ad; the user sees an **impression** and may **click** to a **landing page**.

- Mainly for **awareness** and **retargeting** (top and mid funnel).
- Billed by **CPM or CPC**.`,
        keys: ['visual ads', 'banners', 'ad network', 'Google Display Network', 'programmatic', 'awareness', 'CPM'],
        tip: 'Display = visual ads on other people sites.',
        dg: [{ type: 'steps', items: [{ t: 'Advertiser makes creative' }, { t: 'Ad network / RTB' }, { t: 'Publisher site shows ad' }, { t: 'User clicks' }, { t: 'Landing page' }], perRow: 5, caption: 'Fig 2.13: How display ads reach users' }] },
      { id: 'u2-display-terms', kind: 'table', q: 'Explain Display Advertising terminology: display advertising, banner ad, ad creative, ad impression, ad click.',
        a: `| Term | Description |
|---|---|
| **Display advertising** | Visual ads (**images, videos, banners**) on websites, apps or social media |
| **Banner ad** | A **graphical** web ad (image or animation) shown on a webpage |
| **Ad creative** | The **visual or audio content** used in the advertisement |
| **Ad impression** | A **single instance** of an ad being displayed on a page |
| **Ad click** | User clicks the ad and lands on a **landing page / website** |

Other common terms: **publisher**, **ad network**, **CTA**, **viewability**.`,
        keys: ['display advertising', 'banner ad', 'ad creative', 'ad impression', 'ad click', 'landing page'],
        tip: 'Display, Banner, Creative, Impression, Click.' },
      { id: 'u2-perf-metrics', kind: 'table', q: 'Tabulate the display performance metrics: CTR, CPM, CPC, CPA with formulas.',
        a: `| Metric | Meaning | Formula |
|---|---|---|
| **CTR** (Click-Through Rate) | % who clicked after seeing the ad | **Clicks ÷ Impressions × 100** |
| **CPM** (Cost per Mille) | Cost per **1,000 impressions** | **Cost ÷ Impressions × 1000** |
| **CPC** (Cost per Click) | Amount paid for **each click** | **Cost ÷ Clicks** |
| **CPA** (Cost per Acquisition) | Cost per **conversion** (sale/sign-up) | **Cost ÷ Conversions** |

Example: ₹5,000 for 50,000 impressions → CPM = 5000 ÷ 50000 × 1000 = **₹100**.`,
        keys: ['CTR', 'Cost per Mille', '1,000 impressions', 'CPC', 'CPA', 'conversion', '₹100'],
        tip: 'Mille = thousand.', viz: 'metrics', drill: 'u2-cpc' },
      { id: 'u2-campaign-report', kind: 'numerical', q: 'A campaign spent ₹50,000 for 5,00,000 impressions, 5,000 clicks, 250 conversions and ₹1,50,000 revenue. Compute all metrics.',
        a: `| Metric | Working | Result |
|---|---|---|
| **CTR** | 5000 ÷ 500000 × 100 | **1%** |
| **CPC** | 50000 ÷ 5000 | **₹10** |
| **CPM** | 50000 ÷ 500000 × 1000 | **₹100** |
| **Conversion rate** | 250 ÷ 5000 × 100 | **5%** |
| **CPA** | 50000 ÷ 250 | **₹200** |
| **ROAS** | 150000 ÷ 50000 | **3** |
| **ROI** | (150000 − 50000) ÷ 50000 × 100 | **200%** |

Order: CTR → CVR → cost metrics → return.`,
        keys: ['CTR 1%', 'CPC ₹10', 'CPM ₹100', 'conversion rate 5%', 'CPA ₹200', 'ROAS 3', 'ROI 200%'],
        tip: 'Clicks ÷ impressions first, then cost ÷ each.', viz: 'metrics', drill: 'u2-campaign' },
    ] },
    { id: 'u2-t-buying', title: '2.9 Buying models', cards: [
      { id: 'u2-buying-table', kind: 'table', q: 'Tabulate the digital advertising buying models: what you pay for and best use.',
        a: `| Buying model | What you pay for | Best for |
|---|---|---|
| **CPM** | **1,000 ad impressions** | **Brand awareness** |
| **CPC / PPC** | **Each click** | Driving **website traffic** |
| **CPA** | A **specific user action** | **ROI-focused** performance ads |
| **CPL** | **Each lead** captured | **Lead generation** |
| **CPV** | **Each video view** | **Video** advertising |
| **Flat rate** | **Fixed** time / placement | **Simplicity**, long-term deals |

**Risk moves** from advertiser to publisher as you go **CPM → CPC → CPA**.`,
        keys: ['CPM', 'CPC', 'CPA', 'CPL', 'CPV', 'Flat rate', 'brand awareness', 'lead generation'],
        tip: 'M-C-A-L-V-F: Mille, Click, Action, Lead, View, Flat.', viz: 'buying',
        dg: [{ type: 'hub', center: 'Buying models', items: ['CPM', 'CPC', 'CPA', 'CPL', 'CPV', 'Flat rate'], sub: ['1,000 views', 'each click', 'each action', 'each lead', 'video view', 'fixed fee'], caption: 'Fig 2.14: Six buying models' }] },
      { id: 'u2-buying-cheapest', kind: 'numerical', q: 'Which buying model is cheapest per conversion? CPM ₹60 (CTR 0.5%, CVR 4%), CPC ₹8 (CVR 4%), CPA ₹250.',
        a: `Convert every model into **cost per conversion (CPA)**.

1. **CPM ₹60:** per 1000 impressions → clicks = 1000 × 0.5% = 5; conversions = 5 × 4% = 0.2. CPA = 60 ÷ 0.2 = **₹300**.
2. **CPC ₹8:** CPA = CPC ÷ CVR = 8 ÷ 0.04 = **₹200**.
3. **CPA ₹250:** CPA = **₹250** (fixed).

**CPC is cheapest** (₹200). Real choice also depends on **goal** (awareness favours CPM) and who bears the **risk**.`,
        keys: ['cost per conversion', 'CPM', '₹300', 'CPC', '₹200', 'CPA', '₹250', 'cheapest'],
        tip: 'Always bring everything to cost per conversion.', viz: 'buying', drill: 'u2-buy' },
    ] },
    { id: 'u2-t-tools', title: '2.10 Types of ad tools', cards: [
      { id: 'u2-ad-tools', kind: 'list', q: 'List the types of tools used for digital advertising with examples.',
        a: `| Tool type | Purpose | Examples |
|---|---|---|
| **Search ad platforms** | PPC text ads on search | **Google Ads**, Microsoft Advertising |
| **Social ad managers** | Targeted social ads | **Meta Ads Manager**, LinkedIn Campaign Manager, X Ads |
| **Display / programmatic** | Buy display inventory | **Google Display Network**, **DV360** (DSP), Criteo |
| **Video ad tools** | Video campaigns | **YouTube Ads** (Google Ads) |
| **Creative tools** | Design ads | **Canva**, Adobe Express, Photoshop |
| **Analytics / tracking** | Measure | **Google Analytics**, Search Console, Tag Manager |
| **Email / messaging** | Direct outreach | **Mailchimp**, WhatsApp Business API |
| **Research** | Keywords, competitors | **Google Keyword Planner**, SEMrush |`,
        keys: ['Google Ads', 'Meta Ads Manager', 'Display Network', 'Canva', 'Google Analytics', 'Mailchimp', 'Keyword Planner'],
        tip: 'Search, Social, Display, Video, Create, Track, Mail, Research.' },
      { id: 'u2-adtech', kind: 'compare', q: 'Explain ad network, ad exchange, DSP and SSP.',
        a: `| Term | Role |
|---|---|
| **Ad network** | Collects publisher inventory and sells it to advertisers (**Google AdSense / Display Network**) |
| **Ad exchange** | **Marketplace** where ads are bought and sold by **real-time auction** |
| **DSP** (Demand-Side Platform) | Tool for **advertisers** to buy impressions programmatically |
| **SSP** (Supply-Side Platform) | Tool for **publishers** to sell their inventory |

Flow: **DSP ↔ Exchange ↔ SSP** (programmatic / **RTB**), decided in milliseconds.`,
        keys: ['ad network', 'ad exchange', 'DSP', 'SSP', 'real-time bidding', 'publishers', 'advertisers'],
        tip: 'DSP = Demand = advertiser; SSP = Supply = publisher.',
        dg: [{ type: 'steps', items: [{ t: 'Advertiser', sub: 'DSP' }, { t: 'Ad exchange', sub: 'real-time auction' }, { t: 'Publisher', sub: 'SSP' }], perRow: 3, caption: 'Fig 2.15: Programmatic flow' }] },
      { id: 'u2-ads-structure', kind: 'concept', q: 'Explain the structure of an ad account: campaign, ad set (ad group) and ad.',
        a: `Ad platforms organise ads in **three levels**.

- **Campaign:** the **objective** and overall **budget** (awareness, traffic, sales).
- **Ad set / Ad group:** **audience, placement, schedule, bid**.
- **Ad:** the **creative** (image, text, CTA, landing page).

Test different ads within one ad set to find the best **creative**.`,
        keys: ['Campaign', 'Ad set', 'Ad', 'objective', 'audience', 'creative', 'budget'],
        tip: 'Campaign > Ad set > Ad.',
        dg: [{ type: 'tree', general: true, root: { v: 'Campaign', c: [{ v: 'Ad set 1', c: [{ v: 'Ad A' }, { v: 'Ad B' }] }, { v: 'Ad set 2', c: [{ v: 'Ad C' }] }] }, caption: 'Fig 2.16: Campaign > Ad set > Ad' }] },
    ] },
    { id: 'u2-t-types', title: '2.11 Types of display ads and ad formats', cards: [
      { id: 'u2-types-1', kind: 'list', q: 'Explain display ad types 1 to 5: banner, rich media, video, native, interstitial.',
        a: `1. **Banner ads:** **static or animated image** ads. Sizes: **leaderboard 728×90**, **skyscraper 160×600**, **rectangle 300×250**.
2. **Rich media ads:** **interactive** ads with video, audio or other elements; allow **hover, click, swipe**.
3. **Video ads:** short clips that **auto-play** or need interaction; on websites, **YouTube**, streaming; **in-stream** (before/during/after videos) or **out-stream** (within content).
4. **Native ads:** match the **look and feel** of the site or app; appear as **recommended content** or **sponsored posts**.
5. **Interstitial ads:** **full-screen** ads at **natural transition points** (between pages or app screens); static, animated or video.`,
        keys: ['Banner', '728×90', 'Rich media', 'Video ads', 'in-stream', 'out-stream', 'Native', 'Interstitial', 'full-screen'],
        tip: 'B-R-V-N-I: Banner, Rich, Video, Native, Interstitial.' },
      { id: 'u2-types-2', kind: 'list', q: 'Explain display ad types 6 to 10: responsive, lightbox, retargeting, pop-up/pop-under, playable.',
        a: `6. **Responsive display ads:** **automatically adjust** size, appearance and format to fit placements; built by uploading **headlines, descriptions, images, logos** and letting **Google** assemble them.
7. **Lightbox ads:** **expand** when the user **clicks or hovers**; may include **galleries, videos, product showcases**.
8. **Retargeting / remarketing ads:** target users who **visited the site or interacted with an ad** to bring them back to **purchase or sign up**.
9. **Pop-up and pop-under ads:** open in a **new window/tab**; **pop-ups** appear **in front**, **pop-unders** open **behind** the main window.
10. **Interactive / playable ads:** users engage with a **mini-game or product demo** before clicking through.`,
        keys: ['Responsive', 'Lightbox', 'Retargeting', 'Remarketing', 'Pop-up', 'pop-under', 'Playable', 'mini-game'],
        tip: 'R-L-R-P-P: Responsive, Lightbox, Retargeting, Pop, Playable.' },
      { id: 'u2-types-overview', kind: 'table', q: 'Present the 10 types of display ads in one table with key feature.',
        a: `| # | Type | Key feature |
|---|---|---|
| 1 | **Banner** | Static/animated image |
| 2 | **Rich media** | Interactive (hover, swipe) |
| 3 | **Video** | In-stream / out-stream |
| 4 | **Native** | Matches site look |
| 5 | **Interstitial** | Full screen at transition |
| 6 | **Responsive** | Auto-fits placements |
| 7 | **Lightbox** | Expands on click/hover |
| 8 | **Retargeting** | Re-engages past visitors |
| 9 | **Pop-up / pop-under** | New window front/behind |
| 10 | **Playable** | Mini-game / demo |`,
        keys: ['Banner', 'Rich media', 'Video', 'Native', 'Interstitial', 'Responsive', 'Lightbox', 'Retargeting', 'Pop-up', 'Playable'],
        tip: 'Ten types: 5 + 5.',
        dg: [{ type: 'hub', center: 'Display ads', items: ['Banner', 'Rich media', 'Video', 'Native', 'Interstitial', 'Responsive', 'Lightbox', 'Retargeting', 'Pop-up', 'Playable'], caption: 'Fig 2.17: The 10 types of display ads' }] },
      { id: 'u2-banner-sizes', kind: 'table', q: 'Give the common banner ad sizes and ad formats.',
        a: `**Banner sizes (pixels, width × height):**

| Name | Size | Placement |
|---|---|---|
| **Leaderboard** | **728 × 90** | Top of page |
| **Skyscraper (wide)** | **160 × 600** | Side column |
| **Medium rectangle** | **300 × 250** | Inside content / sidebar |

**Ad formats (file types):** **static image** (JPG/PNG), **animated GIF**, **HTML5** (rich media), **video** (MP4), **text** and **native** units.

Keep files **light** for fast loading and always include a clear **CTA**.`,
        keys: ['728 × 90', '160 × 600', '300 × 250', 'leaderboard', 'skyscraper', 'HTML5', 'GIF', 'static image'],
        tip: '728 wide at the top, 160 tall at the side, 300 box in the middle.',
        dg: [{ type: 'bars', items: [['Leaderboard 728 wide', 728], ['Rectangle 300 wide', 300], ['Skyscraper 160 wide', 160]], unit: ' px width', caption: 'Fig 2.18: Banner widths in pixels' }] },
    ] },
    { id: 'u2-t-case', title: '2.12 Case study: international business in the global online market', cards: [
      { id: 'u2-case-global', kind: 'case', q: 'Case study: Digital marketing strategy of an international business operating in the global online market (illustrative "Globekart", an e-commerce brand selling in 15 countries).',
        a: `*(Illustrative generic case; numbers are invented for teaching.)*

**Objective:** grow **online sales in 15 countries** and cut **CAC**.

**Strategy:**
- **Localise:** language, currency, payment, **local domains / hreflang**.
- **Channel mix:** **SEO + PPC** for intent, **social** and **display/retargeting** for awareness, **email/WhatsApp** for retention.
- **Funnel:** awareness → interest → consideration → intent → purchase.

**Execution:** **Google Ads** by country, **Meta ads**, content in local languages, **CMS** with templates, **A/B tests** on pages, **UTM** tracking in **GA4**.

**Results (illustrative):** CTR from 1% to 1.5%, CAC ₹800 → ₹600, repeat orders up.

**Key takeaways:** **local relevance**, **data-driven optimisation**, balance **acquisition and retention**, watch **ROI and CLV : CAC**.`,
        keys: ['localise', 'SEO', 'PPC', 'retargeting', 'CAC', 'GA4', 'ROI', 'CLV'],
        tip: 'Local words, global data.', viz: 'clv' },
      { id: 'u2-case-lessons', kind: 'list', q: 'What challenges does an international business face in global online marketing and how are they addressed?',
        a: `| Challenge | Solution |
|---|---|
| **Language and culture** | **Localised** content and creatives |
| **Different platforms** (e.g. WeChat in China, WhatsApp in India) | **Platform choice per market** |
| **Payments and currency** | Local **payment methods** |
| **Privacy laws** (**GDPR**, India's DPDP Act) | **Consent**, transparent tracking |
| **Logistics and returns** | Local fulfilment, clear policy |
| **Measuring across markets** | Common **KPIs**, GA4 by country, **UTM** discipline |

Strategy: **think global, act local**.`,
        keys: ['localised', 'platform choice', 'payment', 'GDPR', 'consent', 'KPIs', 'think global act local'],
        tip: 'Think global, act local.' },
    ] },
    { id: 'u2-t-pyq', title: '2.13 Question bank (previous questions)', cards: [
      { id: 'u2-pyq-seo-sem', kind: 'pyq', q: 'What is the difference between SEO and SEM?',
        a: `**SEO (Search Engine Optimization)** improves a site to rank in **unpaid (organic)** results. **SEM (Search Engine Marketing)** promotes a site in search through **paid ads** (and, broadly, SEO as well).

| Point | SEO | SEM |
|---|---|---|
| Traffic | **Organic**, free | **Paid** (PPC) |
| Cost | No per-click fee; effort and time | **Pay per click** |
| Speed | **Slow** (3-6 months) | **Immediate** |
| Duration | **Long-lasting** | **Stops** when budget stops |
| Position | Results area below ads | Top "Sponsored" results |
| Trust / CTR | Users trust organic more | Lower trust but high intent |
| Tools | Keyword research, on-page, backlinks | **Google Ads**, bids, Quality Score |
| Metrics | Rankings, organic traffic | **CPC, CTR, CPA, ROI** |

Best results use **both**: SEM for quick wins and SEO for long-term growth.`,
        keys: ['organic', 'paid', 'PPC', 'slow vs immediate', 'long-term', 'Google Ads', 'keyword', 'Quality Score'],
        tip: 'SEO = earn, SEM = pay.',
        dg: [{ type: 'bars', items: [['SEO speed', 2], ['SEM speed', 9]], unit: ' /10 (illustrative)', hl: [1], caption: 'Fig 2.19: SEM is faster, SEO lasts longer (illustrative)' }] },
      { id: 'u2-pyq-5terms', kind: 'pyq', q: 'Explain any 5 Digital Marketing terminologies.',
        a: `1. **Impression:** one **display** of an ad; the number of opportunities to view. 500 impressions = ad shown 500 times.
2. **Click-Through Rate (CTR):** **Clicks ÷ Impressions × 100**. 5 ÷ 500 × 100 = **1%**.
3. **Conversion rate:** **Conversions ÷ Visitors × 100**. 5 buyers from 100 visits = **5%**.
4. **Cost per Click (CPC):** **Cost ÷ Clicks**. ₹1000 for 100 clicks = **₹10**.
5. **Return on Investment (ROI):** **(Gain − Cost) ÷ Cost × 100**. Spend 50,000, profit 1,00,000 = **200%**.

Others: **Reach, retargeting, A/B testing, CAC, CLV, UX, CMS, bounce rate, KPI**.`,
        keys: ['Impression', 'CTR', '1%', 'Conversion rate', '5%', 'CPC', '₹10', 'ROI'],
        tip: 'I, CTR, CVR, CPC, ROI.', viz: 'metrics', drill: 'u2-ctr' },
      { id: 'u2-pyq-email', kind: 'pyq', q: 'What is email marketing?',
        a: `**Email marketing** is a **direct digital marketing** method of sending **commercial messages** to a **permission-based list** of subscribers to **promote, inform and retain** customers.

**Types:** **newsletters**, **promotional**, **transactional**, **welcome**, **abandoned-cart**.

**Process:** build an **opt-in list** → **segment** → write **subject line, content and CTA** → **send** → track.

**Metrics:**

| Metric | Formula |
|---|---|
| Open rate | Opens ÷ Delivered × 100 |
| CTR | Clicks ÷ Delivered × 100 |
| CTOR | Clicks ÷ Opens × 100 |
| Bounce / unsubscribe rate | Bounced (or unsubscribed) ÷ Sent × 100 |

**Advantages:** **cheap, high ROI, personalised, measurable**. **Limitations:** **spam filters**, **unsubscribes**, needs **consent**.
**Tools:** Mailchimp, HubSpot.`,
        keys: ['commercial messages', 'permission-based', 'newsletter', 'open rate', 'CTOR', 'spam', 'Mailchimp'],
        tip: 'Email = permission + personal + proven ROI.', drill: 'u2-email' },
      { id: 'u2-pyq-crm', kind: 'pyq', q: 'What is CRM and its role in digital marketing?',
        a: `**CRM (Customer Relationship Management)** is the **strategy and software** to **collect, store and analyse customer data and interactions** across the customer lifecycle to **build long-term relationships**. Examples: **Salesforce, HubSpot, Zoho CRM**.

**Role in digital marketing:**
1. **Central customer database** (contacts, purchase history, preferences).
2. **Segmentation and personalisation** of campaigns and emails.
3. **Lead management and scoring**, tracking leads through the **funnel**.
4. **Marketing automation** (welcome, follow-up, cart recovery).
5. **Customer service** and complaint tracking.
6. **Retention and loyalty**, raising **CLV**.
7. **Analytics and reporting**: **ROI**, CAC, campaign performance.
8. **Integration** with email, social, website and ads.

Benefit: better targeting at **lower CAC** and higher **retention**.`,
        keys: ['Customer Relationship Management', 'customer data', 'segmentation', 'lead scoring', 'automation', 'retention', 'CLV', 'Salesforce'],
        tip: 'CRM = know every customer.' },
      { id: 'u2-pyq-kpi', kind: 'pyq', q: 'What are KPIs in digital marketing?',
        a: `A **KPI (Key Performance Indicator)** is a **measurable value** that shows how well a campaign is achieving a **business objective**. A KPI must be **SMART** and tied to a **goal**.

| Category | KPIs |
|---|---|
| **Traffic** | Visits, unique visitors, page views, **reach, impressions** |
| **Engagement** | **Engagement rate, bounce rate, average session duration**, page depth |
| **Conversion** | **Conversion rate, CTR, leads** |
| **Cost** | **CPC, CPM, CPL, CPA, CAC** |
| **Return** | **ROI, ROAS, CLV** |

Example: goal "sell 500 units"; KPI = **conversion rate 5%** and **CPA ≤ ₹200**.

KPIs differ from **metrics**: every KPI is a metric, but only metrics tied to goals are KPIs. They are tracked in **Google Analytics** dashboards.`,
        keys: ['Key Performance Indicator', 'measurable', 'objective', 'traffic', 'engagement', 'conversion rate', 'ROI', 'CPA'],
        tip: 'KPI = metric with a goal.', drill: 'u2-campaign' },
      { id: 'u2-pyq-buying', kind: 'pyq', q: 'Explain the Buying Models used for Digital Marketing advertisement.',
        a: `**Buying models** are the ways advertisers **pay for ad placements or traffic**, deciding how they are charged for user actions or engagement.

| Model | What you pay for | Best for | Example |
|---|---|---|---|
| **CPM** (cost per mille) | **1,000 impressions** | **Brand awareness** | ₹100 per 1000 views |
| **CPC / PPC** | **Each click** | **Website traffic** | ₹10 per click |
| **CPA** | **Specific action** (sale/install) | **ROI-focused** ads | ₹200 per sale |
| **CPL** | **Each lead** | **Lead generation** | ₹50 per form |
| **CPV** | **Each video view** | **Video ads** | ₹1 per view |
| **Flat rate** | **Fixed** fee for time/placement | **Simplicity**, long-term | Sponsorship for a month |

**Choice:** awareness → CPM; traffic → CPC; sales → CPA; leads → CPL. Advertiser **risk** is lowest in CPA.`,
        keys: ['CPM', 'CPC', 'PPC', 'CPA', 'CPL', 'CPV', 'Flat rate', 'brand awareness'],
        tip: 'Awareness-CPM, Traffic-CPC, Sales-CPA, Leads-CPL.', viz: 'buying', drill: 'u2-buy' },
      { id: 'u2-pyq-tools', kind: 'pyq', q: 'Explain the different types of tools used for digital marketing advertisement.',
        a: `Tools used to **plan, run and measure** online advertising:

1. **Search advertising tools:** **Google Ads**, Microsoft Advertising (**PPC** text ads).
2. **Social advertising tools:** **Meta Ads Manager** (Facebook and Instagram), LinkedIn Campaign Manager, X Ads.
3. **Display and programmatic tools:** **Google Display Network**, **DV360 (DSP)**, ad exchanges, Criteo for **retargeting**.
4. **Video advertising:** **YouTube Ads**.
5. **Creative tools:** **Canva**, Adobe tools for banners, videos.
6. **Analytics and tracking tools:** **Google Analytics**, **Search Console**, **Tag Manager**, UTM builder, pixels.
7. **Email and messaging tools:** **Mailchimp**, **WhatsApp Business API**.
8. **Research and testing tools:** **Keyword Planner**, SEMrush, **A/B testing** tools.

Choose tools by **goal, audience and budget**.`,
        keys: ['Google Ads', 'Meta Ads Manager', 'Display Network', 'programmatic', 'Canva', 'Google Analytics', 'Mailchimp', 'Keyword Planner'],
        tip: 'Search, Social, Display, Video, Create, Track, Mail, Research.' },
      { id: 'u2-pyq-display', kind: 'pyq', q: 'Explain the types of Display Ads with different ad formats.',
        a: `**Display ads** are visual ads on websites, apps and social media. **Ten types:**

| # | Type | Description |
|---|---|---|
| 1 | **Banner** | Static/animated image; **728×90** leaderboard, **160×600** skyscraper, **300×250** rectangle |
| 2 | **Rich media** | Interactive: video, audio, hover, swipe |
| 3 | **Video** | Auto-play clips; **in-stream** or **out-stream** |
| 4 | **Native** | Matches look and feel; sponsored posts |
| 5 | **Interstitial** | Full-screen at transitions |
| 6 | **Responsive** | Auto-adjusts size; assets uploaded to Google |
| 7 | **Lightbox** | Expands on click/hover |
| 8 | **Retargeting** | Targets previous visitors |
| 9 | **Pop-up / pop-under** | New window in front / behind |
| 10 | **Playable** | Mini-game/demo |

**Formats:** **static image**, **animated GIF**, **HTML5**, **video**, **text/native**. Common **banner sizes** are 728×90, 160×600, 300×250.`,
        keys: ['Banner', '728×90', 'Rich media', 'Native', 'Interstitial', 'Responsive', 'Lightbox', 'Retargeting', 'Pop-up', 'Playable'],
        tip: 'Ten types: 5 + 5.' },
      { id: 'u2-pyq-smm', kind: 'pyq', q: 'Explain Social Media Marketing with an example.',
        a: `**Social Media Marketing (SMM)** is promoting a brand, product or service on **social platforms** to build **awareness, engagement, leads and sales**.

**Key elements:**
1. **Platforms:** Facebook, Instagram, YouTube, LinkedIn, X (formerly Twitter).
2. **Content:** posts, reels, stories, videos.
3. **Paid ads:** targeted by interest, age, location.
4. **Influencers** and community management.
5. **Analytics:** reach, **engagement rate**, CTR, conversions.

**Example:** **Zomato** uses **witty, trend-based posts** and quick replies on X and Instagram to create **engagement and organic reach**, plus **paid offers** on Meta. Another: **Nykaa** uses **beauty influencers and reels** to drive product discovery.

**Benefits:** low cost, **targeting**, **two-way communication**, measurable. **Limits:** needs consistent effort; **negative feedback** is public.`,
        keys: ['social platforms', 'awareness', 'engagement', 'influencers', 'paid ads', 'Zomato', 'engagement rate'],
        tip: 'Platform + content + paid + people + proof.' },
      { id: 'u2-pyq-gwm', kind: 'pyq', q: 'Explain the term: Google Web Master and Analytics.',
        a: `**Google Webmaster Tools / Search Console (GSC)** is a free service that shows how **Google crawls, indexes and ranks** your site.
- **Features:** **verify** ownership, **submit sitemap**, **performance** report (**clicks, impressions, CTR, position**), **URL inspection**, indexing and **crawl errors**, **mobile usability**, links, security issues.
- Renamed from "Webmaster Tools" in **2015**.

**Google Analytics (GA4)** is a free tool that tracks **user behaviour** on the site or app.
- **Features:** **users, sessions, traffic sources, engagement rate, average session duration, conversions, revenue**, real-time, audiences.
- Installed via a **tracking tag**; **UTM** tags identify campaigns.

| Point | Search Console | Analytics |
|---|---|---|
| Shows | Search visibility | On-site behaviour |
| Key metrics | Impressions, CTR, position | Sessions, conversions |

Used together they support **SEO and campaign decisions**.`,
        keys: ['Search Console', 'crawl', 'sitemap', 'clicks impressions CTR position', 'Google Analytics', 'sessions', 'conversions', 'tracking tag'],
        tip: 'Console = how Google sees you; Analytics = how users use you.' },
    ] },
  ],
});
