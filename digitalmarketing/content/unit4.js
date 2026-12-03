/* Unit 4: Search Engine Optimization. Sources: SEO.txt, Social media Reach- Video Creation & Submission,.txt, Question Bank Unit4.txt, SYLLABUS.md */
window.CRAM = window.CRAM || [];
window.CRAM.push({
  unit: 4, title: 'Search Engine Optimization',
  cheat: [
    ['SEO', 'Improving a website so it ranks higher in the unpaid (organic) results of search engines, to earn more qualified traffic'],
    ['SEO vs SEM', 'SEO = free, organic, slow, lasting; SEM (paid search) = paid ads (PPC), instant, stops when budget stops'],
    ['Search engine pipeline', 'Crawling → Indexing → Ranking / serving'],
    ['Googlebot', "Google's crawler (spider): follows links, fetches pages, sends content to the index"],
    ['Index', "Google's giant database of pages it has crawled and understood"],
    ['robots.txt / sitemap.xml', 'robots.txt tells crawlers what NOT to crawl; XML sitemap lists the URLs you WANT crawled'],
    ['Phase 1 (late 1990s-2000s)', 'Keyword-centric: keyword stuffing, meta tags, directory submissions, link exchanges'],
    ['Phase 2 (mid 2000s)', 'Link quality: PageRank, algorithm updates, nofollow, penalties for spam'],
    ['Phase 3 (2010s)', 'Content and UX: Panda (content), Penguin (links), mobile SEO, site speed'],
    ['Phase 4 (late 2010s-now)', 'Semantic search and AI: RankBrain, BERT, search intent, voice search, E-A-T'],
    ['Panda / Penguin', 'Panda = low-quality/thin content; Penguin = spammy/manipulative links'],
    ['E-E-A-T', 'Experience, Expertise, Authoritativeness, Trustworthiness (slides: E-A-T)'],
    ['White hat', 'Ethical, guideline-following SEO: quality content, real links, good UX; safe and lasting'],
    ['Black hat', 'Rule-breaking tricks: keyword stuffing, cloaking, hidden text, link farms; risks penalty or ban'],
    ['Grey hat', 'Between the two: questionable but not clearly banned (e.g. aggressive link outreach, expired-domain buying)'],
    ['On-page SEO', 'Things on your own pages: title, headings, meta description, content, URL, images, internal links'],
    ['Off-page SEO', 'Signals from outside your site: backlinks, social shares, brand mentions, reviews'],
    ['Technical SEO', 'Crawlability, speed, mobile, HTTPS, sitemap, structured data, Core Web Vitals'],
    ['Local SEO', 'Ranking for "near me" searches: Google Business Profile, NAP consistency, reviews'],
    ['Keyword density', 'Occurrences × words in keyword ÷ total words × 100; keep natural (about 1-2%), above about 3% looks like stuffing'],
    ['Long-tail keyword', '3+ word specific phrase: low volume, low competition, high intent, converts better'],
    ['Keyword tools', 'Google Keyword Planner, SEMrush, Ahrefs, Ubersuggest, Moz Keyword Explorer, Google Trends'],
    ['Backlink', 'A link from another website to yours; acts like a vote of trust; quality beats quantity'],
    ['Domain Authority (DA)', "Moz's 1-100 logarithmic score predicting ranking strength, from linking root domains and total links; NOT a Google ranking factor"],
    ['nofollow', 'rel="nofollow" tells search engines not to pass link credit (introduced 2005)'],
    ['Core Web Vitals', 'LCP ≤ 2.5 s (loading), INP ≤ 200 ms (interactivity), CLS ≤ 0.1 (visual stability)'],
    ['Mobile-first indexing', "Google mainly uses the mobile version of a page for indexing and ranking"],
    ['Organic visits', 'Searches × CTR of ranking position; position 1 gets by far the most clicks'],
    ['Tools', 'Google Search Console (indexing, queries), Google Analytics (traffic, behaviour), SEMrush, Buffer, Canva'],
    ['Maintenance', 'Monitor weekly/monthly, fix broken links and speed, submit sitemaps, refresh old content, track updates'],
    ['Video SEO', 'Keywords in title/description/tags, captions, platform-right format, CTA, embed on site blog'],
  ],
  checklist: [
    'Define the term in one line first (bold the key word), then explain with points.',
    'Always name the pipeline in order: crawling → indexing → ranking when explaining how a search engine works.',
    'For distinctions (on-page vs off-page, white vs black hat) draw a table with 4-6 rows.',
    'Give a concrete example for each technique (title tag, backlink from a news site, keyword stuffing).',
    'Quote the 4 SEO phases with timeframe and an update name each (PageRank, Panda/Penguin, RankBrain/BERT).',
    'Mention ethics and risk: black hat can lead to penalties or de-indexing; quality content + user experience is the core.',
    'For metrics write the formula first, then substitute numbers, then state the unit (%, visits, Rs).',
    'Link SEO to the other units: content marketing, social media reach, analytics and conversion.',
    'Close case/long answers with measurable results (rankings, organic traffic, conversions) and a takeaway.',
  ],
  topics: [
    { id: 'u4-intro', title: '4.1 Introduction to SEO', cards: [
      { id: 'u4-seo-def', kind: 'def', q: 'What is Search Engine Optimization (SEO)? Why is it important?',
        a: `**Search Engine Optimization (SEO)** is the practice of improving a **website** and its content so that it ranks **higher** in the **unpaid (organic)** results of search engines such as Google, bringing more **qualified traffic**.

**Why it matters**
- Most online journeys **start with a search**; people trust organic results more than ads.
- **Free, lasting traffic**: no pay per click, and rankings keep working while content stays good.
- Attracts users with **high intent** (they are already looking), so conversion is better.
- Builds **credibility** and brand visibility and gives a long-run **ROI**.
- Supports every other channel: content, social and email all feed on search visibility.`,
        keys: ['organic', 'unpaid', 'rank higher', 'qualified traffic', 'high intent', 'credibility', 'ROI'],
        tip: 'SEO = be found when they search, without paying per click.',
        dg: [{ type: 'hub', center: 'SEO', items: ['Visibility', 'Free traffic', 'Credibility', 'High intent', 'Long-term ROI', 'Brand trust'], caption: 'Fig 4.1: Benefits of SEO' }] },
      { id: 'u4-seo-vs-sem', kind: 'compare', q: 'Distinguish between SEO and SEM (paid search). What does a Google results page contain?',
        a: `A results page (**SERP**) shows **paid ads** at the top, then **organic results**, plus extras like maps, snippets and videos.

| Basis | SEO (organic) | SEM / paid search (PPC) |
|---|---|---|
| Cost | No cost per click (effort and tools) | **Pay per click** (CPC) |
| Speed | **Slow** (weeks to months) | **Instant** |
| Duration | Lasting benefit | Stops when budget stops |
| Trust | Higher user trust | Lower, marked "Sponsored" |
| Placement | Below ads in the **organic** list | Top/bottom of SERP |
| Control | Depends on algorithm | Controlled by bid and budget |

Best practice: use both; paid for quick wins, SEO for long-term growth.`,
        keys: ['SERP', 'organic', 'pay per click', 'instant', 'slow', 'Sponsored', 'long-term'],
        tip: 'SEO = earn it, SEM = rent it.',
        dg: [{ type: 'row', items: [
          { type: 'steps', items: [{ t: 'Paid ads', sub: 'Sponsored' }, { t: 'Organic results', sub: 'SEO' }, { t: 'Maps / snippets', sub: 'Extras' }], perRow: 3 }], caption: 'Fig 4.2: Layers of a search results page (SERP)' }] },
    ] },
    { id: 'u4-how', title: '4.2 How search engines work', cards: [
      { id: 'u4-process', kind: 'process', q: 'Explain how a search engine works: crawling, indexing and ranking.',
        a: `A search engine works in **three stages**:

1. **Crawling**: automated bots (**Googlebot**) discover pages by following **links** and reading **sitemaps**, then fetch the page content.
2. **Indexing**: the engine analyses text, images, titles and links and stores the page in its **index** (a huge database). Pages blocked by **noindex** or of poor quality may not be indexed.
3. **Ranking / serving**: when a user searches, the engine finds matching indexed pages and orders them using **ranking factors** (relevance, content quality, links, UX, location, device) and shows the **SERP**.`,
        keys: ['crawling', 'Googlebot', 'indexing', 'index', 'ranking', 'links', 'sitemaps', 'SERP'],
        tip: 'C-I-R: Crawl it, Index it, Rank it.',
        dg: [{ type: 'steps', items: [{ t: 'Crawling', sub: 'Googlebot follows links' }, { t: 'Indexing', sub: 'Store and understand' }, { t: 'Ranking', sub: 'Order results for query' }, { t: 'Serving', sub: 'Show the SERP' }], perRow: 4, caption: 'Fig 4.3: How a search engine works' }] },
      { id: 'u4-googlebot', kind: 'def', q: 'What is Googlebot (Google crawler)? How can you control it?',
        a: `**Googlebot** is Google's **web crawler** (also called **spider** or robot): software that continuously **discovers and fetches** web pages and sends them for **indexing**.

- Finds pages by following **hyperlinks** and from submitted **XML sitemaps**.
- Has a **crawl budget**: a limited number of pages it fetches from a site in a time, so a fast, clean site gets crawled better.
- Uses a **smartphone** crawler first (mobile-first indexing).

**Control it**
- **robots.txt**: tells bots which paths **not** to crawl.
- **Meta robots** tag: noindex / nofollow on a page.
- **Google Search Console**: submit sitemap, inspect a URL and request indexing.`,
        keys: ['crawler', 'spider', 'links', 'sitemap', 'crawl budget', 'robots.txt', 'noindex', 'Search Console'],
        tip: 'robots.txt = "keep out", sitemap = "please visit".' },
      { id: 'u4-rankfactors', kind: 'list', q: 'List the main factors a search engine uses to rank pages.',
        a: `Google uses **hundreds of signals**; the main groups are:

1. **Relevance** of content to the query and **search intent**.
2. **Content quality**: original, helpful, up to date (**E-E-A-T**).
3. **Backlinks**: quantity and especially **quality** of links from other sites.
4. **User experience**: **mobile-friendliness**, **page speed**, Core Web Vitals, HTTPS.
5. **On-page elements**: title, headings, keywords in context.
6. **Context**: user's **location**, device and search history.
7. **Engagement** signals such as clicks and time on page (debated).`,
        keys: ['relevance', 'search intent', 'content quality', 'backlinks', 'mobile-friendliness', 'page speed', 'location'],
        tip: 'R-C-B-U: Relevance, Content, Backlinks, User experience.' },
      { id: 'u4-pyq-terms', kind: 'pyq', q: 'Explain the terms: Types of SEO technique, Googlebot (Google Crawler), Google Search Engine.',
        a: `**1. Types of SEO technique**
- By **ethics**: **white hat** (guideline-following), **black hat** (manipulative), **grey hat** (in between).
- By **scope**: **on-page** (content, tags, URLs), **off-page** (backlinks, social signals), **technical** (speed, crawlability, mobile, schema), **local** (Google Business Profile, "near me").

**2. Googlebot (Google crawler)**
- Google's **web crawler/spider** that **discovers and fetches** pages by following links and sitemaps and passes them to **indexing**. Controlled via **robots.txt**, meta robots and Search Console.

**3. Google Search Engine**
- The world's most used **search engine** (over 90% global share, approx.), run by Google. It works by **crawling → indexing → ranking** and uses algorithms and AI (**PageRank**, **RankBrain**, **BERT**) to return the most relevant results on the **SERP**, including ads, maps and snippets.
- Its ranking uses hundreds of signals: relevance, content quality, links, UX, location.`,
        keys: ['white hat', 'black hat', 'on-page', 'off-page', 'technical', 'Googlebot', 'crawler', 'crawling', 'indexing', 'ranking'],
        tip: 'Terms question = three headings, two lines each.' },
      { id: 'u4-pyq-how-seo', kind: 'pyq', q: 'Explain how SEO works.',
        a: `**SEO** works by making a site **easy for search engines to understand** and **valuable for users**, so it ranks higher for target searches.

**Working steps**
1. **Keyword research**: find terms the audience searches (volume, competition, intent).
2. **Crawlability**: the site is built so **Googlebot** can **crawl** it (clean structure, sitemap, robots.txt, fast, mobile-friendly).
3. **Indexing**: pages are **indexed** when content is unique, useful and technically accessible.
4. **On-page optimisation**: keywords placed naturally in title, headings, meta description, URL, image alt text; strong content; internal links.
5. **Off-page optimisation**: earn quality **backlinks**, mentions and social shares to build **authority**.
6. **Ranking**: the algorithm compares relevance, quality, authority and UX and orders results on the **SERP**.
7. **Measure and refine**: track rankings, traffic, CTR and conversions in **Search Console** and **Analytics**; update content.

**Result**: higher rank → more **organic clicks** → more leads and sales without paying per click.`,
        keys: ['keyword research', 'crawl', 'index', 'on-page', 'backlinks', 'ranking', 'SERP', 'Search Console', 'organic'],
        tip: 'Research → Crawl → Index → Optimise → Link → Rank → Measure.',
        dg: [{ type: 'steps', items: [{ t: 'Keyword research' }, { t: 'Crawlable site' }, { t: 'On-page SEO' }, { t: 'Off-page links' }, { t: 'Ranking' }, { t: 'Measure' }], perRow: 3, caption: 'Fig 4.4: How SEO works' }] },
    ] },
    { id: 'u4-history', title: '4.3 SEO phases and history of SEO', cards: [
      { id: 'u4-phases-timeline', kind: 'process', q: 'Describe the four phases of SEO with their timeframe, key focus and example updates (summary table).',
        a: `| Phase | Timeframe | Key focus | Example updates |
|---|---|---|---|
| 1 | Late 1990s-2000s | **Keyword stuffing**, meta tags | Basic keyword tactics |
| 2 | Mid 2000s | **Link quality**, algorithm updates | **PageRank**, **nofollow** |
| 3 | 2010s | **Content quality**, UX, mobile | **Panda**, **Penguin**, mobile-first |
| 4 | Late 2010s-present | **AI**, semantics, search intent | **RankBrain**, **BERT**, **E-A-T** |`,
        keys: ['keyword stuffing', 'PageRank', 'nofollow', 'Panda', 'Penguin', 'RankBrain', 'BERT', 'E-A-T'],
        tip: 'Keywords → Links → Content → AI.',
        dg: [{ type: 'timeline', items: [
          { when: 'Late 1990s-2000s', t: 'Phase 1: Keyword-centric', sub: 'Stuffing, meta tags' },
          { when: 'Mid 2000s', t: 'Phase 2: Link quality', sub: 'PageRank, nofollow' },
          { when: '2010s', t: 'Phase 3: Content and UX', sub: 'Panda, Penguin, mobile' },
          { when: 'Late 2010s-now', t: 'Phase 4: Semantic and AI', sub: 'RankBrain, BERT, E-A-T' }], caption: 'Fig 4.5: The four phases of SEO' }] },
      { id: 'u4-phase1', kind: 'concept', q: 'Explain Phase 1 of SEO: keyword-centric SEO (late 1990s to early 2000s).',
        a: `In the earliest phase search engines had **limited algorithms** that were **easy to manipulate**.

- **Heavy use of keywords** in content and **meta tags** (the keywords meta tag) decided rank.
- **Keyword stuffing** and hidden text were common.
- **Directory submissions** and **link exchanges** were used to gain links.
- Quantity mattered, quality did not; early engines were AltaVista, Yahoo and early Google (1998).`,
        keys: ['keyword', 'meta tags', 'directory submissions', 'link exchanges', 'limited algorithms', 'manipulate'],
        tip: 'Phase 1 = stuff it and submit it.' },
      { id: 'u4-phase2', kind: 'concept', q: 'Explain Phase 2 of SEO: algorithm updates and quality focus (mid 2000s).',
        a: `Search engines began to **reward quality**.

- Google's **PageRank** rated a page by the **number and quality of links** pointing to it, and algorithm updates followed.
- Focus shifted to **link quality, not just quantity**.
- **Spammy tactics** such as **keyword stuffing** began to be **penalised**.
- The **nofollow** attribute was introduced (2005) so site owners could mark links that should not pass credit (e.g. comment spam).`,
        keys: ['PageRank', 'link quality', 'algorithm updates', 'penalised', 'keyword stuffing', 'nofollow'],
        tip: 'Phase 2 = links get judged.' },
      { id: 'u4-phase3', kind: 'concept', q: 'Explain Phase 3 of SEO: content and user experience (2010s).',
        a: `The focus moved to **content and user experience**.

- **Google Panda** (2011) targets **low-quality / thin content**; **Google Penguin** (2012) targets **spammy links**.
- Rise of **content marketing** and **user engagement** metrics.
- **Mobile SEO** and **responsive design** become critical (mobile-first indexing).
- **Site speed** and usability become ranking considerations.`,
        keys: ['Panda', 'Penguin', 'low-quality content', 'spammy links', 'content marketing', 'mobile', 'site speed'],
        tip: 'Panda = content, Penguin = links.' },
      { id: 'u4-phase4', kind: 'concept', q: 'Explain Phase 4 of SEO: semantic search and AI (late 2010s to present).',
        a: `Search became **meaning-based**.

- **RankBrain** (2015, machine learning) and **BERT** (2019, language understanding) rank using **AI**.
- Emphasis on **search intent** and **natural language** rather than exact keywords.
- **Voice search** optimisation gains importance (conversational, question queries).
- **E-A-T** (Expertise, Authoritativeness, Trustworthiness; Google later added **Experience**, making E-E-A-T) becomes key for content quality.`,
        keys: ['RankBrain', 'BERT', 'AI', 'search intent', 'natural language', 'voice search', 'E-A-T'],
        tip: 'Phase 4 = understand the human behind the query.' },
      { id: 'u4-pyq-history', kind: 'pyq', q: 'Write the history of SEO.',
        a: `**SEO** grew as search engines grew. Its history in four phases:

1. **Late 1990s-early 2000s: keyword-centric.** Early engines ranked by **keyword matches** in content and **meta tags**, so webmasters used **keyword stuffing**, **directory submissions** and **link exchanges**. Algorithms were limited and easy to manipulate. (Google was founded in 1998.)
2. **Mid 2000s: algorithm updates and quality.** Google's **PageRank** counted **link quality**, not only quantity. Spam like keyword stuffing started to be **penalised**, and the **nofollow** attribute was introduced.
3. **2010s: content and user experience.** **Panda** (low-quality content) and **Penguin** (spammy links) updates; rise of **content marketing**, **engagement metrics**, **mobile SEO**, **responsive design**, and site speed.
4. **Late 2010s-present: semantic search and AI.** **RankBrain**, **BERT**, focus on **search intent** and natural language, **voice search**, and **E-A-T**.

**Trend**: from tricking the engine to **serving the user**; quality content and user satisfaction are now the core.`,
        keys: ['keyword stuffing', 'directory submissions', 'PageRank', 'nofollow', 'Panda', 'Penguin', 'RankBrain', 'BERT', 'E-A-T'],
        tip: 'Keywords → Links → Content → AI.',
        dg: [{ type: 'timeline', items: [
          { when: '1990s', t: 'Keyword-centric', sub: 'Stuffing, directories' },
          { when: '2000s', t: 'Link quality', sub: 'PageRank, nofollow' },
          { when: '2010s', t: 'Content + UX', sub: 'Panda, Penguin' },
          { when: '2015-now', t: 'Semantic + AI', sub: 'RankBrain, BERT' }], caption: 'Fig 4.6: History of SEO at a glance' }] },
      { id: 'u4-updates-table', kind: 'table', q: 'Tabulate the major Google algorithm updates: PageRank, Panda, Penguin, Hummingbird, RankBrain, BERT, Mobile-first.',
        a: `| Update | Year (approx.) | Targets / purpose |
|---|---|---|
| **PageRank** | 1998 | Rank pages by **link quantity and quality** |
| **Panda** | 2011 | Demote **thin / low-quality content** |
| **Penguin** | 2012 | Penalise **spammy and manipulative links** |
| **Hummingbird** | 2013 | Understand **meaning of whole queries** (semantic) |
| **Mobile-first indexing** | 2016-2020 | Use the **mobile** version for ranking |
| **RankBrain** | 2015 | **Machine learning** to interpret new queries |
| **BERT** | 2019 | Understand **natural-language context** |
| **Core Web Vitals / page experience** | 2021 | Reward **speed and stability** |`,
        keys: ['PageRank', 'Panda', 'Penguin', 'Hummingbird', 'RankBrain', 'BERT', 'Core Web Vitals'],
        tip: 'Panda = content, Penguin = links, BERT = language.' },
      { id: 'u4-future', kind: 'list', q: 'What is the future of SEO?',
        a: `1. **AI-powered search engines** (AI overviews, conversational answers) will keep evolving.
2. Greater emphasis on **user experience** and **personalisation**.
3. Integration with **voice assistants** and **IoT devices** (voice and visual search).
4. Continued importance of **quality content** and **ethical SEO** practices.

**Conclusion**: SEO moved from simple **keyword stuffing** to a sophisticated discipline; staying updated with algorithm changes is crucial, and **user satisfaction** stays at the core.`,
        keys: ['AI-powered', 'user experience', 'personalisation', 'voice assistants', 'IoT', 'quality content', 'ethical SEO'],
        tip: 'AI, UX, Voice, Quality.' },
    ] },
    { id: 'u4-types', title: '4.4 Types of SEO technique', cards: [
      { id: 'u4-types-hats', kind: 'concept', q: 'Explain the types of SEO technique by approach: white hat, black hat and grey hat.',
        a: `| Type | Meaning | Examples | Risk |
|---|---|---|---|
| **White hat** | Follows **search engine guidelines**, serves users | Quality content, real backlinks, fast mobile site | **Safe**, lasting |
| **Black hat** | **Manipulates** algorithms against guidelines | Keyword stuffing, cloaking, link farms | **Penalty / ban** |
| **Grey hat** | **Borderline**, not clearly banned | Aggressive link outreach, buying expired domains, clickbait | Uncertain, may become penalised |`,
        keys: ['white hat', 'black hat', 'grey hat', 'guidelines', 'penalty', 'keyword stuffing', 'link farms'],
        tip: 'White = wins slowly, Black = wins fast then loses all.',
        dg: [{ type: 'matrix', rows: ['White hat', 'Grey hat', 'Black hat'], cols: ['Ethics', 'Risk'], cells: [['Follows rules', 'Low'], ['Borderline', 'Medium'], ['Breaks rules', 'High']], caption: 'Fig 4.7: Hat types compared' }] },
      { id: 'u4-types-scope', kind: 'concept', q: 'Explain the types of SEO by scope: on-page, off-page, technical and local SEO.',
        a: `| Type | Focus | Examples |
|---|---|---|
| **On-page** | Content and HTML **on your pages** | Title, headings, meta description, keywords, URL, alt text, internal links |
| **Off-page** | Signals **outside your site** | **Backlinks**, social shares, brand mentions, guest posts, reviews |
| **Technical** | Site **infrastructure** | Speed, mobile, HTTPS, sitemap, robots.txt, schema, Core Web Vitals |
| **Local** | Ranking in **local searches** | **Google Business Profile**, NAP consistency, local reviews, "near me" |`,
        keys: ['on-page', 'off-page', 'technical', 'local', 'backlinks', 'Google Business Profile', 'schema'],
        tip: 'On = my page, Off = others vouch, Technical = engine room, Local = near me.',
        dg: [{ type: 'hub', center: 'Types of SEO', items: ['On-page', 'Off-page', 'Technical', 'Local'], sub: ['Content, tags', 'Backlinks', 'Speed, crawl', 'Near me'], caption: 'Fig 4.8: Types of SEO by scope' }] },
      { id: 'u4-pyq-hats', kind: 'pyq', q: 'What is the difference between white-hat and black-hat SEO?',
        a: `**White-hat SEO** uses **ethical** techniques that follow search engine **guidelines** and focus on the **user**. **Black-hat SEO** uses **deceptive** tricks to manipulate rankings quickly.

| Basis | White-hat | Black-hat |
|---|---|---|
| Approach | Follows **guidelines** | **Violates** guidelines |
| Focus | **Users** and quality | **Search engine loopholes** |
| Techniques | Quality content, **natural backlinks**, keyword research, fast mobile site | **Keyword stuffing**, **cloaking**, hidden text, **link farms**, doorway pages, paid spam links |
| Results | **Slow** but **long-lasting** | **Quick** but short-lived |
| Risk | Very low | **Penalties**, ranking drop, **de-indexing** |
| Reputation | Builds trust | Damages brand |
| Example | Helpful blog with earned links | Hidden keywords in white text |

**Conclusion**: white hat is the sustainable choice.`,
        keys: ['guidelines', 'keyword stuffing', 'cloaking', 'link farms', 'penalties', 'long-lasting', 'natural backlinks'],
        tip: 'White = users first, Black = engine tricks.' },
      { id: 'u4-blackhat-list', kind: 'list', q: 'List common black-hat SEO techniques and the penalty they risk.',
        a: `1. **Keyword stuffing**: overloading a page with keywords (density far above about 3%).
2. **Cloaking**: showing crawlers different content from users.
3. **Hidden text/links**: white text on white background.
4. **Link farms / paid links**: buying or mass-producing backlinks (hit by **Penguin**).
5. **Doorway pages** and **duplicate/scraped content** (hit by **Panda**).
6. **Comment spam** and fake reviews.

**Penalty**: ranking drop (algorithmic) or **manual action**, up to **removal from the index**; recovery is slow.`,
        keys: ['keyword stuffing', 'cloaking', 'hidden text', 'link farms', 'doorway pages', 'manual action', 'de-index'],
        tip: 'Stuff, cloak, hide, farm.' },
    ] },
    { id: 'u4-keywords', title: '4.5 Keyword planner tools', cards: [
      { id: 'u4-keyword-research', kind: 'method', q: 'How do you do keyword research? Explain search volume, competition and long-tail keywords.',
        a: `**Steps**
1. List **seed keywords** (products, problems, brand).
2. Expand using a **keyword tool** (Keyword Planner, SEMrush, Ahrefs, Ubersuggest).
3. Check **search volume**, **competition** (difficulty) and **intent**.
4. Pick a mix of **head** and **long-tail** keywords and map each to a page.
5. Track rankings and refine.

**Key terms**
- **Search volume**: average monthly searches for a keyword.
- **Competition / difficulty**: how hard it is to rank (in Keyword Planner, competition refers to advertisers bidding).
- **Long-tail keyword**: a longer, specific phrase (3+ words), e.g. "best running shoes for flat feet"; **low volume, low competition, high intent**, converts better.`,
        keys: ['seed keywords', 'search volume', 'competition', 'long-tail', 'intent', 'keyword tool'],
        tip: 'Volume + Competition + Intent; long-tail = easy and sharp.',
        dg: [{ type: 'funnel', stages: [{ t: 'Head: "shoes"', r: 'High volume, hard' }, { t: 'Body: "running shoes"', r: 'Medium' }, { t: 'Long-tail: "flat feet shoes"', r: 'Low volume, high intent' }], caption: 'Fig 4.9: Head vs long-tail keywords' }] },
      { id: 'u4-keyword-tools', kind: 'table', q: 'Name the main keyword planner tools and what each is used for.',
        a: `| Tool | Use |
|---|---|
| **Google Keyword Planner** | Free (needs a Google Ads account); **search volume**, ideas, bid estimates |
| **SEMrush** | **Advanced keyword research**, competitor analysis, site audit |
| **Ahrefs** | Keyword difficulty, **backlink analysis**, content gaps |
| **Ubersuggest** | Budget tool: suggestions, volume, SEO difficulty |
| **Moz Keyword Explorer** | Volume, difficulty, **Domain Authority** |
| **Google Trends** | **Seasonality** and rising topics |
| **Google autocomplete / People also ask** | Free real query ideas |`,
        keys: ['Google Keyword Planner', 'SEMrush', 'Ahrefs', 'Ubersuggest', 'search volume', 'Google Trends'],
        tip: 'Planner for volume, SEMrush/Ahrefs for competitors.' },
      { id: 'u4-intent', kind: 'table', q: 'What are the types of search intent? Give examples.',
        a: `| Intent | User wants | Example query |
|---|---|---|
| **Informational** | To learn | "how to start a blog" |
| **Navigational** | A specific site | "Nykaa login" |
| **Commercial investigation** | To compare | "best budget smartphones 2025" |
| **Transactional** | To buy / act | "buy boAt earbuds online" |

Match **content type to intent**: guides for informational, comparison pages for commercial, product pages for transactional. Since **BERT**, intent matters more than exact keywords.`,
        keys: ['informational', 'navigational', 'commercial', 'transactional', 'search intent', 'content type'],
        tip: 'Learn, Go, Compare, Buy.' },
      { id: 'u4-density', kind: 'formula', q: 'What is keyword density? Give the formula with an example. What density is safe?',
        a: `**Keyword density** is how often a keyword appears on a page relative to the total words.

**Keyword density (%) = (Keyword occurrences × words in keyword) ÷ Total words × 100**

**Example:** the keyword "organic search" (1 phrase) appears **8 times** in a **400-word** page, 2 words each: 8 × 2 ÷ 400 × 100 = **4%**; for a single word keyword used 8 times: 8 ÷ 400 × 100 = **2%**.

- Safe zone: about **1-2%**, written **naturally**; above about **3%** looks like **keyword stuffing**.
- Modern engines care about **topic coverage** and synonyms (**LSI/semantic keywords**), not exact density.`,
        keys: ['keyword density', 'occurrences', 'total words', '× 100', '1-2%', 'keyword stuffing', 'natural'],
        tip: 'Count it, divide by words, keep it under 3%.', viz: 'density', drill: 'u4-density',
        dg: [{ type: 'bars', items: [['Too low', 0.3], ['Natural', 1.5], ['Stuffing', 5]], unit: '%', hl: [1], caption: 'Fig 4.10: Keyword density zones (illustrative)' }] },
    ] },
    { id: 'u4-social', title: '4.6 Social media reach: video creation and submission', cards: [
      { id: 'u4-synergy', kind: 'concept', q: 'Explain the synergy of social media and search.',
        a: `**Social and search reinforce each other.**

- **Social shares** can raise a brand's **credibility**, influence **search rankings** indirectly (more visibility → more links and brand searches) and drive **organic traffic**.
- **Social platforms are search engines**: users look for **product reviews** and **how-to guides** directly on **YouTube, Instagram and TikTok**.
- Social profiles and videos themselves rank on Google, giving extra SERP presence.

Note: social shares are not a confirmed direct Google ranking factor; the benefit is mostly **indirect**.`,
        keys: ['credibility', 'organic traffic', 'search engines', 'YouTube', 'reviews', 'how-to', 'indirect'],
        tip: 'Social spreads it, search keeps it.',
        dg: [{ type: 'cycle', items: ['Share content', 'More visibility', 'Backlinks, brand searches', 'Better rankings'], center: 'Social + Search', caption: 'Fig 4.11: Social and search feed each other' }] },
      { id: 'u4-video-strategy', kind: 'method', q: 'Explain the video creation and submission strategy for SEO and social reach.',
        a: `1. **Prioritise quality visuals**: high-quality, authentic video that tells a **brand story**.
2. **Optimise for each platform**: **vertical** for Instagram Reels and TikTok, **widescreen** for YouTube.
3. **Add searchable elements**: **keywords** in title, description and tags; **closed captions** or on-screen text for accessibility and SEO.
4. **Post consistently**: use a **video content calendar**.
5. **Clear CTAs**: ask viewers to like, share, comment and visit your website or profiles.`,
        keys: ['quality visuals', 'vertical', 'widescreen', 'keywords', 'closed captions', 'content calendar', 'CTA'],
        tip: 'Quality, Platform, Search words, Schedule, CTA.',
        dg: [{ type: 'steps', items: [{ t: 'Quality visuals' }, { t: 'Platform format', sub: 'Vertical / wide' }, { t: 'Keywords + captions' }, { t: 'Consistent posting' }, { t: 'Clear CTA' }], perRow: 5, caption: 'Fig 4.12: Video creation and submission strategy' }] },
      { id: 'u4-video-dist', kind: 'method', q: 'Explain strategic video distribution to improve reach and SEO.',
        a: `1. **Repurpose**: break longer videos into **short clips** ("snackable content") for social media.
2. **Cross-promote**: share every new video across **all social channels**.
3. **Embed** videos in relevant **blog posts** on your website to drive traffic and increase **time on page**.

Also submit a **video sitemap** and upload to YouTube (the second largest search engine) with a keyword-rich title.`,
        keys: ['short clips', 'snackable content', 'share across channels', 'embed', 'blog posts', 'time on page'],
        tip: 'Chop, Share, Embed.' },
      { id: 'u4-youtube-seo', kind: 'platform', q: 'How do you optimise a YouTube video for search?',
        a: `1. **Keyword research** (YouTube autosuggest, Keyword Planner); put the main keyword in the **title** (front-loaded).
2. Write a keyword-rich **description** (first 2 lines matter) with links to your site.
3. Add relevant **tags**, **chapters** and a **custom thumbnail** to improve **CTR**.
4. Upload **captions/subtitles** (accessibility and search).
5. Encourage **watch time**, likes and comments with a strong hook and **CTA**.
6. Add to **playlists** and **embed** on your site.`,
        keys: ['title', 'description', 'tags', 'thumbnail', 'captions', 'watch time', 'playlists'],
        tip: 'Title, Description, Tags, Thumbnail, Captions.' },
    ] },
    { id: 'u4-onsite', title: '4.7 On-site SEO tactics (on-page)', cards: [
      { id: 'u4-onsite-tactics', kind: 'list', q: 'Explain the on-site SEO tactics.',
        a: `1. **Keyword research**: use tools like **Google Keyword Planner** to find terms your audience uses.
2. **On-page optimisation**: include keywords in **titles, headings and meta descriptions**.
3. **Mobile-first design**: a **responsive**, **fast-loading** site, since Google uses **mobile-first indexing**.
4. **High-quality content**: **helpful, reliable and unique** content that meets audience needs.`,
        keys: ['keyword research', 'titles', 'headings', 'meta descriptions', 'mobile-first', 'responsive', 'high-quality content'],
        tip: 'Research, Place, Mobile, Content.' },
      { id: 'u4-onpage-elements', kind: 'table', q: 'List the key on-page SEO elements with best practice for each.',
        a: `| Element | Best practice |
|---|---|
| **Title tag** | Main keyword near the start, about **50-60 characters**, unique per page |
| **Meta description** | About **150-160 characters**, benefit plus CTA; affects **CTR** not rank directly |
| **URL** | Short, readable, keyword, hyphens: /seo-guide |
| **Headings** | One **H1**, logical **H2/H3** structure |
| **Content** | Original, useful, matches intent, natural keywords |
| **Image alt text** | Descriptive text; helps accessibility and image search |
| **Internal links** | Descriptive anchor text to related pages |
| **Schema markup** | Structured data for rich results |`,
        keys: ['title tag', 'meta description', 'URL', 'H1', 'alt text', 'internal links', 'schema'],
        tip: 'Title 60, description 160.', viz: 'serp',
        dg: [{ type: 'bars', items: [['Title (chars)', 60], ['Meta description (chars)', 160]], unit: ' max', caption: 'Fig 4.13: Recommended length limits (approx.)' }] },
      { id: 'u4-pyq-onoff', kind: 'pyq', q: 'Explain the difference between on-page SEO and off-page SEO.',
        a: `**On-page SEO** is optimisation of elements **on your own website**; **off-page SEO** is building **authority and trust outside** it.

| Basis | On-page SEO | Off-page SEO |
|---|---|---|
| Location | Inside the website | Outside, on other sites/platforms |
| Control | **Full** control | **Limited** control |
| Focus | **Relevance** and user experience | **Authority**, trust, popularity |
| Techniques | **Keywords**, title tags, meta descriptions, headings, URLs, image alt, internal linking, content quality, page speed | **Backlinks**, guest posts, social sharing, brand mentions, influencer outreach, reviews |
| Example | Adding the keyword to the title tag | Getting a link from a news site |
| Speed | Results sooner | Slower, ongoing |

**Both are needed**: on-page makes the page worth ranking, off-page proves others agree.`,
        keys: ['on your own website', 'outside', 'control', 'keywords', 'title tags', 'backlinks', 'social sharing', 'authority'],
        tip: 'On = what I say, Off = what others say about me.' },
      { id: 'u4-pyq-blog', kind: 'pyq', q: 'List 4 best practices for optimising blog content for SEO.',
        a: `1. **Target a researched keyword**: pick one primary keyword (plus related long-tail terms) matching **search intent**, and place it naturally in the **title, first paragraph, headings and URL** (no stuffing).
2. **Write high-quality, original, in-depth content**: helpful, accurate, well structured with **H1/H2/H3 headings**, short paragraphs and bullet points; update old posts.
3. **Optimise meta tags and media**: unique **title tag** (about 60 characters) and **meta description** (about 155), compressed images with descriptive **alt text**, videos embedded.
4. **Use internal and external links**: link to related posts with descriptive **anchor text** and cite authoritative external sources; this also helps **backlinks** and crawling.

Bonus: make it **mobile-friendly** and **fast**, add a clear **CTA**, and promote on social media to earn links.`,
        keys: ['primary keyword', 'search intent', 'headings', 'title tag', 'meta description', 'alt text', 'internal links', 'high-quality'],
        tip: 'Keyword, Quality, Meta + media, Links.' },
      { id: 'u4-pyq-mobile', kind: 'pyq', q: 'How does mobile-friendliness affect SEO rankings?',
        a: `**Mobile-friendliness** strongly affects ranking because Google uses **mobile-first indexing**: it mainly **crawls and indexes the mobile version** of a page to decide rank, and most searches now happen on phones.

**Effects**
1. **Ranking signal**: a mobile-friendly, **responsive** page ranks better than one that is not (all else equal); content missing on mobile may not be indexed.
2. **User experience**: readable text, tap-friendly buttons and no horizontal scroll lower the **bounce rate** and raise engagement.
3. **Page speed**: mobile pages must load fast (**Core Web Vitals**); slow pages lose rankings and visitors.
4. **Conversions**: easier browsing and checkout increases sales.
5. **Local and voice search** are mostly mobile.

**How to ensure**: responsive design, compressed images, readable fonts, no intrusive pop-ups, test with **Search Console** and Lighthouse.`,
        keys: ['mobile-first indexing', 'responsive', 'ranking signal', 'user experience', 'bounce rate', 'page speed', 'Core Web Vitals'],
        tip: 'Phone version = the version Google judges.' },
      { id: 'u4-pyq-internal', kind: 'pyq', q: 'Describe how internal linking benefits SEO.',
        a: `**Internal links** are hyperlinks from one page of your site to another page of the **same site**.

**Benefits**
1. **Crawling and indexing**: helps **Googlebot** discover new and deep pages, so fewer **orphan pages**.
2. **Passes link equity** (authority) from strong pages to others, boosting their rankings.
3. **Site structure and context**: clear hierarchy (home → category → page); **anchor text** tells search engines what the target is about.
4. **User experience**: guides visitors to related content, lowering **bounce rate** and increasing **time on site** and page views.
5. **Conversions**: leads readers to key pages such as products and sign-ups.

**Best practice**: descriptive anchor text, relevant links, a logical **site hierarchy**, fix **broken links**, avoid too many links per page.`,
        keys: ['internal links', 'crawling', 'link equity', 'anchor text', 'site structure', 'bounce rate', 'orphan pages'],
        tip: 'Internal links = roads for bots and people.',
        dg: [{ type: 'tree', general: true, root: { v: 'Home', c: [{ v: 'Category A', c: [{ v: 'Post 1' }, { v: 'Post 2' }] }, { v: 'Category B', c: [{ v: 'Product' }] }] }, caption: 'Fig 4.14: Site hierarchy that internal links reinforce' }] },
    ] },
    { id: 'u4-offsite', title: '4.8 Off-site SEO and technical SEO', cards: [
      { id: 'u4-offsite-tactics', kind: 'list', q: 'Explain off-site and technical SEO tactics.',
        a: `1. **Link building**: encourage **high-quality backlinks** from reputable sites. Social media helps by distributing content people **naturally want to link to**.
2. **Website structure**: a **logical, organised** structure that is easy for search engines and users to navigate.
3. **Performance metrics**: monitor **Core Web Vitals** such as **loading speed** to ensure good user experience.

Other off-site activities: guest posting, digital PR, brand mentions, reviews, influencer outreach.`,
        keys: ['link building', 'backlinks', 'reputable', 'website structure', 'Core Web Vitals', 'loading speed', 'guest posting'],
        tip: 'Links, Structure, Speed.' },
      { id: 'u4-pyq-backlinks', kind: 'pyq', q: 'What are backlinks and why are they important in SEO?',
        a: `A **backlink** (inbound link) is a link from **another website to yours**. Search engines treat it as a **vote of confidence**, based on Google's original **PageRank** idea.

**Importance**
1. **Ranking signal**: more **quality** backlinks signal **authority** and improve rank.
2. **Discovery**: helps **Googlebot** find and index your pages.
3. **Referral traffic**: visitors click through from the linking site.
4. **Brand credibility** and **Domain Authority** growth.

**Quality factors**: relevance of linking site, its **authority**, **anchor text**, **dofollow** vs **nofollow**, and natural placement. **Quality matters more than quantity**; spammy links invite **Penguin** penalties.

**How to earn**: great content, guest posts, digital PR, broken-link building, infographics.`,
        keys: ['inbound link', 'vote of confidence', 'PageRank', 'authority', 'referral traffic', 'quality over quantity', 'dofollow', 'Penguin'],
        tip: 'Backlink = vote; trusted voters count more.',
        dg: [{ type: 'hub', center: 'Your site', items: ['News site', 'Blog', 'Directory', 'Social post', 'Partner'], sub: ['High value', 'Good', 'Low', 'nofollow', 'Good'], caption: 'Fig 4.15: Backlinks pointing to your site (value varies)' }] },
      { id: 'u4-nofollow', kind: 'compare', q: 'Distinguish dofollow and nofollow links.',
        a: `| Basis | Dofollow | Nofollow |
|---|---|---|
| Attribute | Default (no attribute) | **rel="nofollow"** (also sponsored, ugc) |
| Link equity | **Passes** authority | Generally **does not pass** credit (a hint to Google) |
| Use | Editorial, earned links | Paid links, comments, user content |
| Introduced | Always | **2005** (Phase 2) to fight comment spam |

A natural profile has **both**; only dofollow links are valuable for ranking.`,
        keys: ['rel="nofollow"', 'link equity', 'dofollow', 'paid links', 'comment spam', '2005'],
        tip: 'Nofollow = "I do not vouch for this".' },
      { id: 'u4-pyq-da', kind: 'pyq', q: 'Explain the concept of Domain Authority (DA) and how it is calculated.',
        a: `**Domain Authority (DA)** is a **search ranking score** developed by **Moz** that predicts how likely a **website** is to rank on search engine result pages. It ranges from **1 to 100**; higher means stronger ranking potential.

**Calculation**
- Computed by a **machine-learning model** from many signals, chiefly the number of **linking root domains** (unique domains linking to you) and the **total number of links**, plus link quality.
- It is **logarithmic**: going from 20 to 30 is easier than from 70 to 80.
- It is **comparative**: used to compare sites, not as an absolute figure; it is **recalculated** as the link profile changes.

**Important**: DA is a **third-party metric**, **not a Google ranking factor**; Google does not use it. It is only a useful **estimate** to compare competitors and judge link prospects.

**To improve**: earn quality backlinks from relevant high-DA sites, remove toxic links, publish great content, improve internal linking.`,
        keys: ['Moz', '1 to 100', 'logarithmic', 'linking root domains', 'total links', 'third-party metric', 'not a Google ranking factor', 'compare'],
        tip: 'DA = Moz, 1-100, log scale, not Google.' },
      { id: 'u4-local', kind: 'platform', q: 'What is local SEO? How do you optimise a business for local search (Google Business Profile)?',
        a: `**Local SEO** helps a business appear in **location-based searches** ("cafe near me") and the **Google Maps local pack**.

1. **Claim and complete** your **Google Business Profile**: name, category, hours, photos, services.
2. Keep **NAP** (Name, Address, Phone) **consistent** everywhere.
3. Collect and reply to **customer reviews**.
4. Use **local keywords** and location pages; list in **local directories** for citations.
5. Ensure the site is **mobile-friendly**.`,
        keys: ['local search', 'Google Business Profile', 'NAP', 'reviews', 'local keywords', 'citations', 'near me'],
        tip: 'Claim, complete, consistent, reviews.' },
    ] },
    { id: 'u4-technical', title: '4.9 Technical SEO', cards: [
      { id: 'u4-cwv', kind: 'table', q: 'What are Core Web Vitals? State the three metrics and good thresholds.',
        a: `**Core Web Vitals** are Google's **user experience metrics** (part of page experience) measuring loading, interactivity and visual stability.

| Metric | Measures | Good threshold |
|---|---|---|
| **LCP** (Largest Contentful Paint) | **Loading** of main content | ≤ **2.5 s** |
| **INP** (Interaction to Next Paint) | **Responsiveness** (replaced FID in 2024) | ≤ **200 ms** |
| **CLS** (Cumulative Layout Shift) | **Visual stability** | ≤ **0.1** |

Improve by compressing images, using a CDN and caching, minimising JavaScript and reserving space for images/ads.`,
        keys: ['LCP', '2.5 s', 'INP', '200 ms', 'CLS', '0.1', 'loading', 'visual stability'],
        tip: 'LCP loads, INP reacts, CLS stays still.' },
      { id: 'u4-tech-checklist', kind: 'list', q: 'List the main technical SEO elements of a website.',
        a: `1. **Crawlability**: working **robots.txt**, no blocked key pages, no broken links.
2. **XML sitemap** submitted in **Search Console**.
3. **HTTPS** security.
4. **Mobile-friendly** responsive design.
5. **Site speed** and **Core Web Vitals**.
6. **Clean site structure** and URLs; **canonical tags** to avoid duplicate content.
7. **Structured data (schema)** for rich snippets.
8. Proper **redirects** (301) and a helpful **404** page.`,
        keys: ['robots.txt', 'XML sitemap', 'HTTPS', 'mobile-friendly', 'Core Web Vitals', 'canonical', 'schema', '301'],
        tip: 'Crawl, Map, Secure, Speed, Schema.' },
    ] },
    { id: 'u4-organic', title: '4.10 Optimising organic search ranking', cards: [
      { id: 'u4-optimise-organic', kind: 'method', q: 'How do you optimise organic search ranking? Explain the steps.',
        a: `1. **Research** keywords and **search intent**.
2. Create **high-quality, unique content** that matches intent (**E-E-A-T**).
3. Optimise **on-page** elements: title, meta description, headings, URL, alt text.
4. Fix **technical** issues: crawlability, speed, **mobile-first**, HTTPS.
5. Build **internal links** and earn **backlinks**.
6. Improve **CTR** with compelling titles and snippets (schema).
7. **Measure** in Search Console and Analytics; **update** content regularly.`,
        keys: ['keyword research', 'search intent', 'high-quality content', 'on-page', 'technical', 'backlinks', 'CTR', 'Search Console'],
        tip: 'Intent, Content, On-page, Technical, Links, CTR, Measure.',
        dg: [{ type: 'steps', items: [{ t: 'Research intent' }, { t: 'Quality content' }, { t: 'On-page tags' }, { t: 'Technical fixes' }, { t: 'Links' }, { t: 'Measure + update' }], perRow: 3, caption: 'Fig 4.16: Steps to improve organic ranking' }] },
      { id: 'u4-organic-ctr', kind: 'numerical', q: 'How do you estimate organic visits and revenue from a keyword ranking? Work an example.',
        a: `**Organic visits = Monthly searches × CTR of ranking position**
**Revenue = Visits × Conversion rate × Average order value**

**Example (illustrative CTRs):** keyword with **10,000** searches/month.

| Position | CTR | Visits |
|---|---|---|
| 1 | 30% | 3,000 |
| 3 | 10% | 1,000 |
| 10 | 2% | 200 |

At position 3 with **2% conversion** and **Rs 1,500** order value: 1,000 × 0.02 = 20 orders → 20 × 1,500 = **Rs 30,000**. Moving to position 1 triples visits (3,000 → 60 orders → **Rs 90,000**).

Moral: the **top positions take most clicks**.`,
        keys: ['monthly searches', 'CTR', 'position', 'visits', 'conversion rate', 'average order value', 'Rs 30,000'],
        tip: 'Searches × position CTR = visits.', drill: 'u4-organic',
        dg: [{ type: 'bars', items: [['Pos 1', 30], ['Pos 2', 15], ['Pos 3', 10], ['Pos 5', 5], ['Pos 10', 2]], unit: '% CTR', hl: [0], caption: 'Fig 4.17: Illustrative organic CTR by position' }] },
      { id: 'u4-eeat', kind: 'concept', q: 'What is E-E-A-T and how do you demonstrate it?',
        a: `**E-E-A-T** is the quality framework in Google's rater guidelines: **Experience**, **Expertise**, **Authoritativeness**, **Trustworthiness** (slides: E-A-T).

- **Experience**: first-hand use (real photos, case notes).
- **Expertise**: qualified author bylines and bios.
- **Authoritativeness**: recognised by others (backlinks, mentions).
- **Trustworthiness**: accurate facts, HTTPS, contact info, reviews, transparent policies.

It is most important for **YMYL** topics (health, finance). It is not a direct score but guides ranking systems.`,
        keys: ['Experience', 'Expertise', 'Authoritativeness', 'Trustworthiness', 'author bio', 'YMYL', 'backlinks'],
        tip: 'E-E-A-T: Experience, Expertise, Authority, Trust.' },
    ] },
    { id: 'u4-maintain', title: '4.11 Maintenance, SEO tactics and tools', cards: [
      { id: 'u4-maintenance', kind: 'list', q: 'Explain ongoing SEO maintenance.',
        a: `SEO is **continuous**, not one-time.

1. **Monitor performance weekly/monthly**: **organic traffic**, **keyword rankings**, user behaviour in **Google Analytics** and **Google Search Console**.
2. **Fix technical issues regularly**: resolve **broken links**, improve **site speed**, submit **updated sitemaps**.
3. **Refresh existing content**: update outdated posts and pages so they stay relevant and accurate.
4. **Stay current**: follow industry news and **Google algorithm updates** to adapt strategy.`,
        keys: ['monitor', 'organic traffic', 'keyword rankings', 'broken links', 'site speed', 'sitemaps', 'refresh content', 'algorithm updates'],
        tip: 'Monitor, Fix, Refresh, Follow.',
        dg: [{ type: 'cycle', items: ['Monitor', 'Fix issues', 'Refresh content', 'Track updates'], center: 'SEO upkeep', caption: 'Fig 4.18: The SEO maintenance loop' }] },
      { id: 'u4-tools', kind: 'table', q: 'List the tools for SEO and social video success and their uses.',
        a: `| Tool | Use |
|---|---|
| **Google Search Console** | Monitor performance, fix **indexing** issues, find new **keyword** opportunities |
| **Google Analytics** | Track **website traffic** and user behaviour |
| **Canva** / video editors | Create visually appealing, customised **videos** |
| **Buffer** | **Schedule** social posts and track performance |
| **SEMrush** | **Advanced keyword research** and competitive analysis |`,
        keys: ['Google Search Console', 'indexing', 'Google Analytics', 'Canva', 'Buffer', 'SEMrush'],
        tip: 'Console fixes, Analytics counts, Canva creates, Buffer schedules, SEMrush spies.',
        dg: [{ type: 'hub', center: 'SEO toolkit', items: ['Search Console', 'Analytics', 'Canva', 'Buffer', 'SEMrush'], sub: ['Indexing', 'Traffic', 'Video', 'Scheduling', 'Keywords'], caption: 'Fig 4.19: Tools for success' }] },
      { id: 'u4-gsc', kind: 'platform', q: 'How is Google Search Console used for SEO? Name its key reports.',
        a: `**Google Search Console** is Google's **free** tool to monitor a site's presence in search.

1. **Verify** the site (DNS or HTML tag).
2. **Submit** the XML **sitemap**.
3. **Performance report**: clicks, impressions, **CTR**, average position by query/page.
4. **Indexing (Pages) report** and **URL Inspection**: see why pages are not indexed, request indexing.
5. **Experience**: Core Web Vitals and mobile usability.
6. **Links** report and manual action alerts.

**vs Google Analytics**: Search Console shows **how people find you in search**; Analytics shows **what they do on the site**.`,
        keys: ['verify', 'sitemap', 'Performance', 'impressions', 'CTR', 'URL Inspection', 'Core Web Vitals', 'indexing'],
        tip: 'Console = before the click, Analytics = after.' },
      { id: 'u4-together', kind: 'process', q: 'Putting it all together: summarise the integrated SEO and social video approach.',
        a: `1. Create **high-quality, platform-specific video** content.
2. **Optimise** your website and social profiles with **targeted keywords**.
3. **Distribute** content consistently across all relevant channels.
4. **Engage** with your audience to build **authority and trust**.
5. **Maintain SEO health** by regularly monitoring performance and fixing technical issues.`,
        keys: ['platform-specific video', 'targeted keywords', 'distribute consistently', 'engage', 'authority and trust', 'monitor'],
        tip: 'Create, Optimise, Distribute, Engage, Maintain.',
        dg: [{ type: 'cycle', items: ['Create video', 'Optimise keywords', 'Distribute', 'Engage', 'Maintain'], center: 'Integrated SEO', caption: 'Fig 4.20: Putting it all together' }] },
    ] },
    { id: 'u4-audit', title: '4.12 Website SEO auditing', cards: [
      { id: 'u4-audit-steps', kind: 'method', q: 'What is a website SEO audit? Explain how to conduct one.',
        a: `An **SEO audit** is a systematic **health check** of a website to find issues that hold back organic performance.

1. **Crawl the site** with a tool (Screaming Frog, SEMrush Site Audit, Search Console).
2. **Technical check**: indexing, robots.txt, sitemap, **broken links**, redirects, HTTPS, **speed** and **Core Web Vitals**, mobile.
3. **On-page check**: titles, meta descriptions, headings, **duplicate content**, thin pages, alt text.
4. **Content check**: gaps, outdated pages, **keyword** coverage and intent.
5. **Off-page check**: **backlink profile**, toxic links, competitor comparison.
6. **Prioritise** issues by impact and **fix** them.
7. **Re-measure** against a baseline of KPIs.`,
        keys: ['health check', 'crawl', 'technical', 'on-page', 'backlink profile', 'broken links', 'prioritise', 'baseline'],
        tip: 'Crawl, Technical, On-page, Content, Links, Fix, Re-measure.',
        dg: [{ type: 'steps', items: [{ t: 'Crawl site' }, { t: 'Technical' }, { t: 'On-page' }, { t: 'Content' }, { t: 'Backlinks' }, { t: 'Fix + re-measure' }], perRow: 3, caption: 'Fig 4.21: Website SEO audit flow' }] },
      { id: 'u4-audit-kpis', kind: 'numerical', q: 'Which KPIs measure the result of an SEO audit? Work a before/after example.',
        a: `**KPIs**: **organic sessions**, **keyword rankings** (average position), **organic CTR**, **conversion rate**, **bounce rate**, **page speed**, **indexed pages**, **backlinks/referring domains**.

**% change = (After - Before) ÷ Before × 100**

**Example (illustrative):**

| KPI | Before | After | Change |
|---|---|---|---|
| Organic sessions / month | 8,000 | 12,000 | +50% |
| Conversion rate | 2% | 2.5% | +25% |
| Orders | 160 | 300 | +87.5% |

Orders = sessions × conversion rate: 8,000 × 2% = 160; 12,000 × 2.5% = **300**. Growth compounds because **traffic and conversion both improved**.`,
        keys: ['organic sessions', 'keyword rankings', 'CTR', 'conversion rate', 'bounce rate', '% change', 'before and after'],
        tip: '(After - Before) ÷ Before × 100.', drill: 'u4-audit', viz: 'metrics' },
      { id: 'u4-audit-tools', kind: 'table', q: 'Name tools used for website SEO auditing and what they check.',
        a: `| Tool | Checks |
|---|---|
| **Google Search Console** | Indexing, errors, performance, mobile usability |
| **Google Analytics (GA4)** | Organic traffic, behaviour, conversions |
| **PageSpeed Insights / Lighthouse** | Speed and **Core Web Vitals** |
| **Screaming Frog** | Crawl: broken links, titles, redirects |
| **SEMrush / Ahrefs** | Site audit, backlinks, rankings, competitors |
| **Mobile-friendly test** | Mobile usability |`,
        keys: ['Search Console', 'Analytics', 'PageSpeed Insights', 'Screaming Frog', 'SEMrush', 'Ahrefs'],
        tip: 'Console, Analytics, PageSpeed, Frog, SEMrush.', viz: 'serp' },
    ] },
    { id: 'u4-case', title: '4.13 Case study: SEO strategy of an online business', cards: [
      { id: 'u4-case-bakery', kind: 'case', q: 'Case study: SEO strategy of an online business for improving organic visibility (generic example: an online handmade-snacks store in Pune).',
        a: `*Generic, illustrative case; numbers are not from a real company.*

**Objective**: raise **organic visibility** and cut dependence on paid ads for an online snacks store with low Google traffic.

**Strategy**
1. **Audit** found slow mobile pages, duplicate product titles, no sitemap and few backlinks.
2. **Keyword research**: long-tail terms such as "buy bhakarwadi online Pune".
3. **Content plan**: blog and **video recipes** on YouTube and Reels, embedded on product pages.

**Execution**
- Fixed **technical** issues: speed, mobile, HTTPS, sitemap in **Search Console**.
- **On-page**: unique titles/meta, headings, alt text, **internal links**, schema.
- **Off-page**: guest posts on food blogs, **backlinks**, **local SEO** with Google Business Profile and reviews.
- Monthly **monitoring** and content refresh.

**Results (illustrative)**: organic sessions **+60%** in 6 months, more page-1 keywords, orders up and **lower ad spend**.

**Key takeaways**: audit first; fix technical basics; target long-tail intent; combine content, links and social video; SEO is **continuous** and compounds.`,
        keys: ['audit', 'long-tail', 'technical', 'on-page', 'backlinks', 'local SEO', 'Search Console', 'organic sessions'],
        tip: 'Audit, Keywords, Fix, Content, Links, Monitor.',
        dg: [{ type: 'steps', items: [{ t: 'Audit', sub: 'Find issues' }, { t: 'Keywords', sub: 'Long-tail' }, { t: 'Fix technical' }, { t: 'Content + video' }, { t: 'Links + local' }, { t: 'Monitor' }], perRow: 3, caption: 'Fig 4.22: Strategy flow of the online business case' }] },
      { id: 'u4-case-lessons', kind: 'concept', q: 'What lessons does an online business learn from an SEO strategy? State the success factors and common mistakes.',
        a: `**Success factors**
- **Intent-matched** content and long-tail keywords.
- A **fast, mobile-friendly, crawlable** site.
- **Quality backlinks** and brand authority (**E-E-A-T**).
- Regular **audits**, monitoring and content refresh.

**Common mistakes**
- **Keyword stuffing** or buying links (**black hat**).
- Ignoring **mobile** and page speed.
- Duplicate or thin content.
- Expecting overnight results; SEO takes **3-6 months**.
- Not tracking results.`,
        keys: ['intent', 'long-tail', 'mobile-friendly', 'quality backlinks', 'audit', 'keyword stuffing', 'duplicate content', '3-6 months'],
        tip: 'Quality + patience + measurement.' },
    ] },
  ],
});
