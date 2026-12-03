/* Unit 3: Social Media Marketing. Sources: Unit -3 SMM.txt, Facebook_Marketing_Presentation.txt, Question Bank Unit 3.txt, SYLLABUS.md (Unit III) */
window.CRAM = window.CRAM || [];
window.CRAM.push({
  unit: 3, title: 'Social Media Marketing',
  cheat: [
    ['SMM', 'Using social platforms to connect with an audience, build awareness, drive traffic and sales'],
    ['SMM objectives', 'Brand awareness, engagement, lead generation, customer service'],
    ['Platforms', 'Facebook = awareness/community; Instagram = visual/influencers; X = news/trends; LinkedIn = B2B/recruiting; TikTok = viral/Gen Z; YouTube = long video/tutorials'],
    ['Social strategy steps', 'SMART goals > audience > platform selection > competitor analysis > budget & resources'],
    ['Content pillars', 'Educational, promotional, entertaining (+ calendar, visual branding, tone, UGC, hashtags)'],
    ['Engagement tactics', 'Reply to comments, polls & contests, influencer collaborations, live sessions & Q&A'],
    ['Social KPIs', 'Reach, impressions, engagement rate, CTR, conversions'],
    ['Engagement rate', '(Likes + comments + shares) ÷ followers × 100'],
    ['Follower growth rate', '(New - lost followers) ÷ starting followers × 100'],
    ['B2C vs B2B social', 'B2C: emotion, impulse, FB/IG/YouTube/TikTok; B2B: logic, long cycle, LinkedIn, thought leadership, leads'],
    ['FB ad types (6)', 'Image, video, carousel, slideshow, collection, lead generation'],
    ['Ads Manager structure', 'Campaign (objective) > Ad set (audience, budget, schedule, placement) > Ad (creative, copy, CTA)'],
    ['Targeting options', 'Core (demographics, interests, behaviours), Custom (own data), Lookalike (similar to best customers)'],
    ['Boost vs campaign', 'Boost = quick, simple, from Page post; Campaign = full Ads Manager control of objective, audience, placement'],
    ['A/B test', 'Change ONE variable, split audience, same budget, compare CTR/CPA, pick winner'],
    ['Ad copy rules', 'Hook first, benefit-led, short, clear CTA, social proof/urgency, match creative and landing page'],
    ['Power Editor', 'Old bulk-editing tool for Chrome; merged into Ads Manager in 2018'],
    ['Facebook Shops', 'Online store on FB/IG built from a Commerce Manager catalogue; checkout on Meta or website'],
    ['FB Live', 'Real-time video broadcast: Q&A, launches, events; notifies followers'],
    ['Hashtags', '# + keyword that groups posts by topic: branded, trending, niche'],
    ['Facebook Avatar', 'Customisable cartoon version of yourself used in comments, stories, Messenger'],
    ['YouTube account', 'Personal Google account > create channel > Brand Account (business name, multiple managers)'],
    ['YPP full tier', '1,000 subscribers + 4,000 public watch hours in 12 months OR 10M public Shorts views in 90 days'],
    ['YPP early tier', '500 subscribers (fan funding: memberships, Super Chat), 3 uploads in 90 days, 3,000 watch hours or 3M Shorts views'],
    ['YouTube revenue share', 'Creator gets 55% of ad revenue on long-form; YouTube keeps 45%'],
    ['RPM', 'Revenue per 1,000 views = earnings ÷ views × 1,000'],
    ['YouTube ad formats', 'Skippable in-stream, non-skippable in-stream, bumper (6 s), in-feed, Shorts ads, masthead'],
    ['YouTube Analytics', 'Views, watch time, CTR, average view duration, retention, traffic sources, demographics, RPM'],
  ],
  checklist: [
    'Start with a one-line definition, then list the points: do not write an essay.',
    'Use the exact terms: Campaign > Ad Set > Ad, core/custom/lookalike, boost vs ad campaign, YPP.',
    'Give a real or clearly labelled illustrative example (Indian brand if possible).',
    'Distinguish B2C and B2B whenever the question mentions a business context.',
    'Quote formulas with a worked example: engagement rate, CTR, RPM, follower growth.',
    'Mention the current name with the old one: Meta Ads Manager (Power Editor merged 2018).',
    'Link every tactic to a KPI or objective: awareness, engagement, leads, sales.',
    'Use a table for any "difference between" or "types of" answer, and draw the Campaign > Ad Set > Ad tree.',
    'End case answers with Objective / Strategy / Execution / Results / Key takeaways.',
  ],
  topics: [
    { id: 'u3-smm', title: '3.1 Social Media Marketing basics', cards: [
      { id: 'u3-smm-def', kind: 'def', q: 'Define Social Media Marketing (SMM) and state its key objectives.',
        a: `**Social Media Marketing (SMM)** uses **social media platforms** to connect with an **audience**, build **brand awareness**, drive **website traffic** and ultimately increase **sales**.

**Key objectives:**
1. **Brand awareness**: get the brand seen and remembered.
2. **Engagement**: likes, comments, shares, conversations.
3. **Lead generation**: collect enquiries, sign-ups, contact details.
4. **Customer service**: answer queries and complaints publicly and quickly.`,
        keys: ['social media platforms', 'brand awareness', 'website traffic', 'engagement', 'lead generation', 'customer service'],
        tip: 'A-E-L-S: Awareness, Engagement, Leads, Service.',
        dg: [{ type: 'hub', center: 'SMM objectives', items: ['Brand awareness', 'Engagement', 'Lead generation', 'Customer service'], caption: 'Fig 3.1: Four key objectives of SMM' }] },
      { id: 'u3-why', kind: 'concept', q: 'Why does social media matter for marketers?',
        a: `Social media matters because of **scale**, **cost** and **feedback**.

- **Huge reach**: about **4.9+ billion users** worldwide (as of 2025, approximate).
- **Cost-effective**: low entry cost; small budgets can be **targeted** precisely, unlike TV or print.
- **Real-time customer feedback and insights**: comments, polls, messages and analytics show what customers think **immediately**.
- **Two-way communication** builds community and trust.
- **Measurable**: every impression, click and conversion is tracked.`,
        keys: ['4.9 billion users', 'cost-effective', 'real-time feedback', 'targeting', 'two-way communication', 'measurable'],
        tip: 'Reach + Rupees + Reaction (feedback).' },
      { id: 'u3-platforms', kind: 'table', q: 'List the major social media platforms and the marketing use of each.',
        a: `| Platform | Best used for |
|---|---|
| **Facebook** | **Brand awareness**, **community building** (Pages, Groups) |
| **Instagram** | **Visual storytelling**, **influencers**, Reels, shopping |
| **X (formerly Twitter)** | **News**, **trends**, real-time engagement |
| **LinkedIn** | **B2B marketing**, **recruiting**, thought leadership |
| **TikTok** | **Viral** short video, **Gen Z** reach |
| **YouTube** | **Long-form video**, tutorials, search-driven discovery |

Choose platforms where your **target audience** already spends time.`,
        keys: ['Facebook', 'Instagram', 'X (formerly Twitter)', 'LinkedIn', 'TikTok', 'YouTube', 'B2B', 'Gen Z'],
        tip: 'FB community, IG visuals, X news, LI B2B, TT Gen Z, YT tutorials.',
        dg: [{ type: 'hub', center: 'Social platforms', items: ['Facebook', 'Instagram', 'X', 'LinkedIn', 'TikTok', 'YouTube'], sub: ['Awareness', 'Visuals', 'News, trends', 'B2B, hiring', 'Viral, Gen Z', 'Long video'], caption: 'Fig 3.2: Platform and its marketing strength' }] },
      { id: 'u3-strategy', kind: 'process', q: 'Explain the steps in building a social media strategy.',
        a: `A social strategy turns random posting into a **planned**, measurable activity.

1. **Set SMART goals**: Specific, Measurable, Achievable, Relevant, Time-bound (e.g. +20% followers in 3 months).
2. **Define the target audience**: age, location, interests, pain points (personas).
3. **Platform selection**: pick the platforms where that audience is active.
4. **Competitor analysis**: study what rivals post, how audiences react, gaps to exploit.
5. **Budget and resources**: money for ads/tools, people for content, time for community management.`,
        keys: ['SMART goals', 'target audience', 'platform selection', 'competitor analysis', 'budget and resources'],
        tip: 'Goal, Who, Where, Rivals, Rupees.',
        dg: [{ type: 'steps', items: [{ t: 'SMART goals' }, { t: 'Target audience' }, { t: 'Platform selection' }, { t: 'Competitor analysis' }, { t: 'Budget & resources' }], perRow: 5, caption: 'Fig 3.3: Building a social strategy' }] },
      { id: 'u3-content', kind: 'list', q: 'Explain the elements of a social media content strategy.',
        a: `A **content strategy** decides **what** to post, **when** and **in what voice**.

1. **Content pillars**: 3-4 recurring themes, e.g. **educational**, **promotional**, **entertaining** (a common mix is mostly value, a little selling).
2. **Calendar planning**: schedule posts by date, platform and format for consistency.
3. **Visual branding and tone of voice**: same colours, logo, fonts and personality everywhere.
4. **User-generated content (UGC) and trends**: reshare customer posts; join relevant trends.
5. **Hashtag strategy**: branded, trending and niche tags to improve discovery.`,
        keys: ['content pillars', 'educational', 'promotional', 'entertaining', 'calendar', 'tone of voice', 'user-generated content', 'hashtag'],
        tip: 'Pillars, Calendar, Brand look, UGC, Hashtags.',
        dg: [{ type: 'hub', center: 'Content strategy', items: ['Content pillars', 'Calendar', 'Visual branding & tone', 'UGC & trends', 'Hashtags'], caption: 'Fig 3.4: Content strategy elements' }] },
      { id: 'u3-engage-tactics', kind: 'list', q: 'Explain the main engagement tactics on social media.',
        a: `**Engagement** turns followers into an active community.

- **Responding to comments** and messages quickly: shows the brand listens.
- **Running polls and contests**: cheap interaction; contests also grow reach and followers.
- **Influencer collaborations**: borrow the trust of creators with the right audience.
- **Live sessions and Q&A**: real-time interaction, builds trust and answers objections.

Measure the result with **engagement rate**.`,
        keys: ['responding to comments', 'polls', 'contests', 'influencer collaborations', 'live sessions', 'Q&A'],
        tip: 'Reply, Polls/contests, Influencers, Live.' },
      { id: 'u3-kpis', kind: 'list', q: 'What are the key social media analytics metrics (KPIs)? How often should they be reported?',
        a: `| KPI | Meaning |
|---|---|
| **Reach** | Unique people who saw the content |
| **Impressions** | Total times content was displayed (includes repeats) |
| **Engagement rate** | Interactions as % of followers/reach |
| **CTR** | Clicks ÷ impressions × 100 |
| **Conversions** | Sign-ups, purchases, leads from social |

**Reporting frequency:** quick checks **weekly**, a full report **monthly**, strategy review **quarterly**, so decisions use trends and not single-day spikes.`,
        keys: ['reach', 'impressions', 'engagement rate', 'CTR', 'conversions', 'monthly report'],
        tip: 'Reach is people, impressions are views.', viz: 'metrics' },
      { id: 'u3-engrate', kind: 'formula', q: 'What is engagement rate? Give the formula with an example.',
        a: `**Engagement rate** shows how actively the audience **interacts** with content.

**Engagement rate = (Likes + Comments + Shares) ÷ Followers × 100**

(Can also be divided by **reach** or **impressions** for a post-level rate; state which you use.)

**Example:** a post gets 300 likes, 50 comments, 50 shares; followers = 10,000 → 400 ÷ 10,000 × 100 = **4%**.

A higher rate means content is **relevant**; it also helps the platform **algorithm** show it more.`,
        keys: ['likes + comments + shares', 'followers', '× 100', '4%', 'interactions', 'reach'],
        tip: 'Engagement = actions over audience.', viz: 'social', drill: 'u3-engage',
        dg: [{ type: 'bars', items: [['Post A', 2.1], ['Post B', 4.0], ['Post C', 1.2]], unit: '% ER', hl: [1], caption: 'Fig 3.5: Engagement rate of three posts (illustrative)' }] },
      { id: 'u3-growth', kind: 'formula', q: 'How do you calculate follower growth rate? Give an example.',
        a: `**Follower growth rate** shows how fast the **audience** is growing.

**Growth rate = (New followers - Lost followers) ÷ Starting followers × 100**

**Example:** start with 5,000 followers, gain 700, lose 200 in a month → net +500 → 500 ÷ 5,000 × 100 = **10%** monthly growth.

Always use **net** growth, and pair it with **engagement rate**, as a large but silent audience has little value.`,
        keys: ['new followers', 'lost followers', 'starting followers', '× 100', '10%', 'net growth'],
        tip: 'Net gain over where you started.', drill: 'u3-growth', viz: 'social' },
      { id: 'u3-pyq-fund', kind: 'pyq', q: 'Explain the fundamentals of Social Media Marketing with its significance.',
        a: `**Meaning:** **Social Media Marketing (SMM)** leverages **social media platforms** (Facebook, Instagram, X, LinkedIn, TikTok, YouTube) to **connect** with an audience, build **brand awareness**, drive **website traffic** and increase **sales**.

**Fundamentals (how it works):**
1. **Goals**: SMART goals tied to awareness, engagement, leads or service.
2. **Audience and platform**: define personas, choose where they are.
3. **Content**: pillars, calendar, visuals, tone, UGC, hashtags.
4. **Engagement**: replies, polls, contests, influencers, live Q&A.
5. **Paid + organic**: free posting plus targeted ads.
6. **Analytics**: reach, impressions, engagement rate, CTR, conversions.

**Significance:**
- **4.9+ billion users** (2025): enormous reach.
- **Cost-effective** compared with traditional media.
- **Real-time feedback** and insights.
- **Builds brand and community**, supports customer service.
- **Measurable ROI** and precise targeting.

**Example:** Zomato's witty, trend-based posts raise awareness and engagement at very low cost.`,
        keys: ['social media platforms', 'brand awareness', 'website traffic', 'SMART goals', 'content', 'engagement', 'analytics', 'cost-effective', 'real-time feedback'],
        tip: 'Goals, Audience, Content, Engage, Pay, Analyse.' },
      { id: 'u3-pyq-imp', kind: 'pyq', q: 'Explain the importance of Social Media Marketing.',
        a: `**Importance of SMM:**
1. **Wide reach**: billions of users across platforms, local to global.
2. **Brand awareness and recall**: constant visibility in the feed.
3. **Cost-effective**: low-cost organic posts and small-budget ads.
4. **Targeted advertising**: demographics, interests, behaviours.
5. **Customer engagement and loyalty**: two-way conversation, community.
6. **Real-time feedback and insights**: understand needs, test ideas quickly.
7. **Lead generation and sales**: lead forms, shops, links to the website.
8. **Customer service**: fast public support builds trust.
9. **Measurable results**: analytics show exactly what works.
10. **Competitive necessity**: customers expect brands to be present.

| Without SMM | With SMM |
|---|---|
| One-way broadcast | Two-way dialogue |
| Slow, vague feedback | Instant data |
| Costly mass media | Targeted, scalable budgets |`,
        keys: ['wide reach', 'brand awareness', 'cost-effective', 'targeted advertising', 'engagement', 'real-time feedback', 'lead generation', 'measurable'],
        tip: 'Reach, Rupees, Reaction, Results.' },
      { id: 'u3-listening', kind: 'concept', q: 'What is social listening and how should a brand handle a social media crisis?',
        a: `**Social listening** = tracking **mentions, keywords, hashtags and sentiment** about your brand and competitors (tools: Meta Business Suite, Hootsuite, Brandwatch, Google Alerts) to gain **insight** and respond early.

**Handling a crisis (negative viral post):**
1. **Monitor** and detect quickly.
2. **Pause** scheduled promotional posts.
3. **Acknowledge** publicly and fast; do not delete or argue.
4. **Apologise and fix**; move detailed talks to DMs.
5. **Update** openly until resolved, then review lessons.`,
        keys: ['social listening', 'mentions', 'sentiment', 'monitor', 'acknowledge', 'apologise', 'pause scheduled posts'],
        tip: 'Listen, pause, own it, fix it.' },
    ] },
    { id: 'u3-b2cb2b', title: '3.2 B2C and B2B perspectives', cards: [
      { id: 'u3-b2c', kind: 'compare', q: 'Distinguish between the B2C and B2B perspectives of social media marketing.',
        a: `| Basis | **B2C** (business to consumer) | **B2B** (business to business) |
|---|---|---|
| Audience | Individual consumers | Decision makers, professionals, buying committees |
| Appeal | **Emotional**, entertaining, aspirational | **Logical**, ROI, expertise, trust |
| Buying cycle | **Short**, impulse purchases | **Long**, multi-stage, many approvers |
| Main platforms | **Facebook, Instagram, TikTok, YouTube** | **LinkedIn**, X, YouTube, webinars |
| Content | Videos, memes, offers, UGC, influencers | White papers, case studies, thought leadership |
| Goal | Awareness, engagement, direct **sales** | **Lead generation**, relationships, authority |
| Example | Zomato, Nykaa | Tata Consultancy Services, Salesforce |

Common to both: SMART goals, analytics and **customer service**.`,
        keys: ['emotional', 'logical', 'short buying cycle', 'long buying cycle', 'LinkedIn', 'lead generation', 'thought leadership', 'sales'],
        tip: 'B2C = heart and speed; B2B = head and patience.',
        dg: [{ type: 'funnel', stages: [{ t: 'Awareness' }, { t: 'Consideration' }, { t: 'Decision' }], left: 'B2C: fast', right: 'B2B: slow', caption: 'Fig 3.6: Same funnel, different speed and appeal' }] },
      { id: 'u3-b2c-tactics', kind: 'list', q: 'Explain how a B2C brand uses social media marketing.',
        a: `A **B2C** brand sells directly to **consumers**, so social media is used to create **desire** and **conversion** quickly.

- **Entertaining and visual content**: Reels, memes, stories on **Instagram/Facebook/TikTok**.
- **Influencer marketing** and **UGC** for social proof.
- **Shoppable posts** and **Facebook/Instagram Shops** for direct purchase.
- **Contests, offers, polls** to drive engagement.
- **Customer care** via comments and DMs.
- KPIs: **engagement rate, CTR, conversions, ROAS**.

**Example:** Nykaa uses beauty tutorials and influencer reviews to push shoppers to buy.`,
        keys: ['consumers', 'Instagram', 'influencer', 'user-generated content', 'shoppable posts', 'contests', 'ROAS'],
        tip: 'B2C = feel, share, buy.' },
      { id: 'u3-b2b-tactics', kind: 'list', q: 'Explain how a B2B brand uses social media marketing.',
        a: `A **B2B** brand sells to **businesses**: decisions are rational and slow, so social media builds **trust**, **authority** and **leads**.

- **LinkedIn** company pages, employee advocacy, **LinkedIn Ads** targeting by job title, industry, company size.
- **Thought leadership**: articles, reports, webinars, **case studies**.
- **Lead-generation forms** and gated content (white papers).
- **Account-based marketing** to named companies.
- **Recruiting and employer branding**.
- KPIs: **leads, cost per lead, pipeline value**, not just likes.

**Example:** a software firm shares a case study on LinkedIn, captures leads, and nurtures them by email.`,
        keys: ['LinkedIn', 'thought leadership', 'case studies', 'lead generation', 'webinars', 'job title', 'cost per lead'],
        tip: 'B2B = prove, educate, capture leads.' },
      { id: 'u3-linkedin', kind: 'platform', q: 'How does a company use LinkedIn for B2B marketing?',
        a: `1. Build a complete **Company Page** (logo, About, specialities).
2. Post **thought leadership**: articles, polls, short videos, documents (carousel PDFs).
3. **Employee advocacy**: staff share and comment, widening organic reach.
4. **LinkedIn Ads**: Sponsored Content, Message Ads, **Lead Gen Forms**, targeting by **job title, industry, company size, seniority**.
5. **LinkedIn Groups and events/webinars**.
6. **Recruiting** with Jobs and employer branding.
7. Measure **leads, cost per lead, engagement, followers by industry**.`,
        keys: ['Company Page', 'thought leadership', 'employee advocacy', 'Lead Gen Forms', 'job title', 'webinars', 'cost per lead'],
        tip: 'Page, Posts, People, Paid, Pipeline.' },
    ] },
    { id: 'u3-fb', title: '3.3 Understanding Facebook marketing', cards: [
      { id: 'u3-fb-intro', kind: 'concept', q: 'What is Facebook Marketing? Why is it important?',
        a: `**Facebook marketing** means promoting a business on Facebook through a **Page**, **organic posts**, **Groups** and **paid ads** (managed in **Meta Ads Manager**).

**Why important:**
- **Wide user base and global reach**: over **2.9 billion** monthly active users (the slide figure; about 3 billion+ in 2024-25).
- **Advanced targeting options**: demographics, interests, behaviours, custom data.
- **Cost-effective advertising**: you set the budget.
- **Builds brand awareness and customer engagement**.

Facebook, Instagram, Messenger and WhatsApp are managed together by **Meta**.`,
        keys: ['Page', 'Groups', 'paid ads', '2.9 billion', 'advanced targeting', 'cost-effective', 'brand awareness', 'Meta'],
        tip: 'Reach, Targeting, Cost, Brand.' },
      { id: 'u3-fb-strategies', kind: 'list', q: 'Explain the key strategies for successful Facebook marketing.',
        a: `1. **Create engaging content**: images, videos, stories, Reels.
2. **Use Facebook Ads for targeted campaigns**: audiences, objectives, budgets.
3. **Leverage Facebook Groups and communities**: build trust and loyalty.
4. **Consistent posting and interaction**: regular schedule, reply to every comment and message.
5. **Track performance using Facebook Insights**: reach, engagement, best times, audience data.

Then **test and optimise** continuously.`,
        keys: ['engaging content', 'Facebook Ads', 'Groups', 'consistent posting', 'Facebook Insights', 'targeted campaigns'],
        tip: 'Content, Ads, Groups, Consistency, Insights.',
        dg: [{ type: 'steps', items: [{ t: 'Engaging content' }, { t: 'Targeted ads' }, { t: 'Groups & communities' }, { t: 'Consistent posting' }, { t: 'Track Insights' }], perRow: 5, caption: 'Fig 3.7: Five key Facebook strategies' }] },
      { id: 'u3-pyq-fbbenefits', kind: 'pyq', q: 'What are the key benefits of using Facebook for business marketing?',
        a: `1. **Massive audience**: about 3 billion monthly users; your customers are already there.
2. **Precise targeting**: age, location, interests, behaviours, custom and lookalike audiences.
3. **Cost-effective**: start with a small daily budget; pay only for **clicks/impressions** as chosen.
4. **Brand awareness**: Page, posts and ads keep the brand visible.
5. **Customer engagement**: comments, Messenger, Groups, Live build relationships.
6. **Multiple ad formats**: image, video, carousel, slideshow, collection, lead ads.
7. **Measurable**: Ads Manager and Insights show reach, clicks and conversions.
8. **Sales tools**: Shops, catalogue ads, lead forms, Messenger.
9. **Retargeting** through the Meta Pixel.
10. **Scalable**: suits a local shop to a global brand.

**Example:** a Pune bakery targets people within 5 km who like cakes, spending a few hundred rupees a day.`,
        keys: ['massive audience', 'precise targeting', 'cost-effective', 'brand awareness', 'engagement', 'ad formats', 'measurable', 'retargeting'],
        tip: 'Audience, Aim, Affordable, Awareness, Action.' },
      { id: 'u3-pyq-groups', kind: 'pyq', q: 'How can Facebook Groups be used for organic marketing?',
        a: `**Facebook Groups** are communities around a shared interest; they give **organic** (unpaid) reach because members get notifications.

**Ways to use them:**
1. **Create a brand/niche group** (e.g. a fitness brand's "30-day challenge" group) to build **community and loyalty**.
2. **Share valuable content**: tips, tutorials, polls, behind the scenes: **educate, not just sell**.
3. **Join relevant groups** and answer questions as an expert; soft-promote where rules allow.
4. **Customer support** and quick feedback.
5. **Exclusive offers and early access** to members.
6. **Gather insights**: discussions reveal needs and objections.
7. **User-generated content**: reviews, photos.
8. **Moderate** with clear rules to keep quality.

**Why organic works:** high trust, higher visibility than Page posts, **zero ad cost**. Avoid spam.`,
        keys: ['community', 'organic', 'valuable content', 'customer support', 'exclusive offers', 'feedback', 'user-generated content', 'moderation'],
        tip: 'Community first, selling second.' },
      { id: 'u3-insights', kind: 'concept', q: 'What is Facebook Insights (Meta Business Suite Insights) and what metrics does it give?',
        a: `**Facebook Insights** is the free analytics for **Pages** inside **Meta Business Suite**.

**Metrics:**
- **Reach** and **impressions** (visits, views).
- **Engagement**: reactions, comments, shares, link clicks.
- **Followers**: growth and demographics (age, gender, city).
- **Best times** when followers are online.
- **Video**: 3-second views, watch time, retention.
- **Top posts** and content types.

**Use:** decide **what and when to post**, compare organic vs paid, and report KPIs. **Ads Manager** reports the paid side (spend, CPC, CPM, conversions).`,
        keys: ['Insights', 'Meta Business Suite', 'reach', 'engagement', 'followers', 'demographics', 'best times', 'Ads Manager'],
        tip: 'Insights = organic Page; Ads Manager = paid.' },
      { id: 'u3-page', kind: 'method', q: 'How do you set up a Facebook Business Page?',
        a: `1. Log in with your **personal profile**; **Create > Page**.
2. Enter **Page name** and **category**.
3. Add **profile picture (logo)** and **cover photo**.
4. Fill **About**: description, address, hours, website, contact.
5. Add a **CTA button** (Shop Now, Message, Call).
6. Publish the first posts and invite friends to like/follow.
7. Add **admin roles** and link **Instagram** and **WhatsApp**.
8. Use **Meta Business Suite** to schedule posts and reply to messages.`,
        keys: ['personal profile', 'Create Page', 'category', 'logo', 'cover photo', 'About', 'CTA button', 'admin roles', 'Meta Business Suite'],
        tip: 'Name, Brand, About, Button, Publish.' },
    ] },
    { id: 'u3-fbads', title: '3.4 Facebook advertising: types, first ad, campaigns', cards: [
      { id: 'u3-adtypes', kind: 'table', q: 'List the six types of Facebook ads with one use each.',
        a: `| Ad type | Description | Best for |
|---|---|---|
| **Image ads** | Single picture with text and CTA | Simple, quick promotions |
| **Video ads** | Short video in feed, Stories, Reels | Storytelling, demos |
| **Carousel ads** | **Multiple images or videos** in a single ad, each with its own link | Showing several products or steps |
| **Slideshow ads** | Looping video-like sequence of still images, light on data | Low-bandwidth markets, no video budget |
| **Collection ads** | Cover image/video + product grid opening an Instant Experience | Mobile shopping |
| **Lead generation ads** | In-app form to capture name, email, phone | B2B leads, sign-ups |`,
        keys: ['image ads', 'video ads', 'carousel', 'slideshow', 'collection', 'lead generation', 'multiple images'],
        tip: 'I-V-C-S-C-L.',
        dg: [{ type: 'hub', center: 'Facebook ad types', items: ['Image', 'Video', 'Carousel', 'Slideshow', 'Collection', 'Lead gen'], sub: ['1 picture', 'Motion', 'Multi-card', 'Loop', 'Product grid', 'Form'], caption: 'Fig 3.8: Six Facebook ad formats' }] },
      { id: 'u3-pyq-formats', kind: 'pyq', q: 'Explain in detail the different types of ad formats on Facebook.',
        a: `Facebook (Meta) offers formats matched to the campaign **objective**.

1. **Image ads**: one image, headline, text, **CTA button**. Simple, cheap to make. *Use:* awareness, offers.
2. **Video ads**: in News Feed, Stories, Reels, in-stream. Sound-off friendly captions help. *Use:* product demos, brand stories.
3. **Carousel ads**: **multiple images and videos in a single ad**, 2-10 cards, each with its own headline and link. *Use:* a catalogue, step-by-step features. Example: a clothing brand shows 5 kurtas.
4. **Slideshow ads**: video-like loop of 3-10 **still images** with music/text; loads fast on slow connections. *Use:* brands without video resources.
5. **Collection ads**: a **cover** plus 4 product images that open a full-screen **Instant Experience** (catalogue). *Use:* mobile e-commerce, discovery to purchase.
6. **Lead generation ads**: pre-filled **forms** inside Facebook; no landing page needed. *Use:* newsletter sign-ups, quotes, admissions.

Also: **Stories and Reels ads**, **Messenger ads**, **Dynamic/catalogue ads**, **Advantage+ catalogue ads**.

| Format | Strength | Limit |
|---|---|---|
| Image | Fast, cheap | One message only |
| Video | High engagement | Production cost |
| Carousel | Many products | Needs several assets |
| Slideshow | Light | Less dynamic |
| Collection | Shopping flow | Needs catalogue |
| Lead | Easy data capture | Lead quality varies |`,
        keys: ['image ads', 'video ads', 'carousel', 'multiple images and videos', 'slideshow', 'collection', 'Instant Experience', 'lead generation', 'CTA'],
        tip: 'Still, Motion, Many, Loop, Shop, Form.' },
      { id: 'u3-pyq-boost', kind: 'pyq', q: 'Explain the difference between "Boosting a Post" and "Running a Facebook Ad Campaign."',
        a: `**Boosting a post** is a one-click paid promotion of an **existing Page post**. A **Facebook ad campaign** is built in **Ads Manager** with full control.

| Basis | **Boosted post** | **Ad campaign (Ads Manager)** |
|---|---|---|
| Where created | From the Page post ("Boost" button) | Meta Ads Manager |
| Objective | Few (engagement, messages, traffic) | Many (awareness, traffic, leads, sales, app promotion) |
| Targeting | Basic (location, age, interests, saved) | **Core, custom, lookalike**, detailed |
| Placements | Mostly Facebook/Instagram feed | Automatic or manual (Feed, Stories, Reels, Audience Network) |
| Ad formats | Only the post itself | All formats incl. carousel, collection, lead |
| Optimisation and A/B testing | Limited | Full: bidding, delivery, A/B tests |
| Reporting | Simple | Detailed, conversions, pixel |
| Best for | Beginners, quick reach on a good post | Goal-driven marketers, sales, scaling |
| Effort | **Very low** | Higher |

**Example:** a cafe boosts a festival post for quick likes; a retailer runs a conversion campaign with lookalike audiences for sales.`,
        keys: ['existing post', 'Ads Manager', 'objectives', 'targeting', 'placements', 'A/B testing', 'reporting', 'beginners'],
        tip: 'Boost = easy, Campaign = control.' },
      { id: 'u3-pyq-structure', kind: 'pyq', q: 'Describe the structure of a Facebook Ads campaign (Campaign > Ad Set > Ad).',
        a: `Meta Ads Manager organises ads in **three levels**.

1. **Campaign**: sets the **objective** (awareness, traffic, engagement, leads, sales). One campaign = one goal. Can have a **campaign budget (Advantage campaign budget)**.
2. **Ad set**: sets **audience**, **budget and schedule**, **placements**, **optimisation and delivery** (what you pay for). Different ad sets test different audiences.
3. **Ad**: the **creative**: image/video, headline, primary text, CTA, destination URL. Multiple ads in an ad set test creatives.

| Level | Controls |
|---|---|
| Campaign | Objective, buying type, campaign budget |
| Ad set | Audience, budget, schedule, placement, bid |
| Ad | Format, creative, copy, CTA, link |

**Example:** Campaign "Diwali Sales" (Conversions) > Ad set 1 (women 25-40, Pune) with Ad A (image), Ad B (video); Ad set 2 (lookalike) with Ad C (carousel).`,
        keys: ['Campaign > Ad set > Ad', 'objective', 'audience', 'budget', 'schedule', 'placements', 'creative', 'CTA'],
        tip: 'Goal, Who/Where/How much, What they see.',
        dg: [{ type: 'tree', general: true, root: { v: 'Campaign', c: [{ v: 'Ad set 1', c: [{ v: 'Ad A' }, { v: 'Ad B' }] }, { v: 'Ad set 2', c: [{ v: 'Ad C' }] }] }, caption: 'Fig 3.9: Campaign > Ad set > Ad (objective, audience, creative)' }] },
      { id: 'u3-objectives', kind: 'list', q: 'What campaign objectives does Meta Ads Manager offer?',
        a: `Meta groups objectives (current naming: **ODAX**) into six, matching the funnel:

1. **Awareness**: reach people likely to remember the brand.
2. **Traffic**: send people to a website or app.
3. **Engagement**: messages, video views, post interactions, page likes.
4. **Leads**: collect contact details via forms or Messenger.
5. **App promotion**: installs and in-app actions.
6. **Sales**: purchases, catalogue sales (conversions).

Pick the objective that matches the **real business goal**; Facebook then optimises delivery to people likely to do that action.`,
        keys: ['awareness', 'traffic', 'engagement', 'leads', 'app promotion', 'sales', 'objective'],
        tip: 'A-T-E-L-A-S.' },
      { id: 'u3-firstad', kind: 'method', q: 'How do you create your first ad on Facebook?',
        a: `**Prerequisites:** a **Facebook Page**, a personal profile as admin, an **ad account** with payment method (via **Meta Business Suite/Business Manager**).

1. Open **Meta Ads Manager** > **Create**.
2. Choose a **campaign objective** (e.g. Traffic or Sales).
3. **Ad set**: define the **audience** (location, age, interests), **budget** (daily or lifetime), **schedule**, **placements** (automatic recommended).
4. **Ad**: select the Page/Instagram account, **format**, upload creative, write **headline, text, CTA**, add the website URL.
5. **Preview** on feed, Stories and Reels.
6. **Publish**; the ad goes into **review** (usually within 24 hours).
7. **Monitor** results and optimise.`,
        keys: ['Facebook Page', 'ad account', 'Ads Manager', 'objective', 'audience', 'budget', 'placements', 'creative', 'review', 'publish'],
        tip: 'Page, Objective, Audience, Budget, Creative, Publish.',
        dg: [{ type: 'steps', items: [{ t: 'Page + ad account' }, { t: 'Choose objective' }, { t: 'Audience & budget' }, { t: 'Creative & copy' }, { t: 'Preview & publish' }, { t: 'Monitor & optimise' }], perRow: 3, caption: 'Fig 3.10: Creating the first Facebook ad' }] },
      { id: 'u3-pyq-targeting', kind: 'pyq', q: 'List and explain three audience targeting options available in Facebook Ads Manager.',
        a: `| Option | Meaning | Example |
|---|---|---|
| **Core audiences** | Built from **demographics** (age, gender, location, language), **interests** and **behaviours** | Women 22-35 in Mumbai interested in skincare |
| **Custom audiences** | Built from **your own data**: customer list, website visitors (**Meta Pixel**), app users, engagement | **Retarget** visitors who abandoned the cart |
| **Lookalike audiences** | New people **similar to your best customers** (source = custom audience; 1%-10% similarity) | Find people like your top 1,000 buyers |

**Remarks:**
- Core = **find** new people by profile; Custom = **re-reach** known people; Lookalike = **scale** to similar new people.
- A good plan combines them: lookalikes for acquisition, custom for retargeting.
- Targeting is the **ad set** level setting.`,
        keys: ['core audiences', 'demographics', 'interests', 'behaviours', 'custom audiences', 'customer list', 'Meta Pixel', 'lookalike', 'similar to best customers'],
        tip: 'Core = profile, Custom = your list, Lookalike = twins.',
        dg: [{ type: 'hub', center: 'Audience targeting', items: ['Core', 'Custom', 'Lookalike'], sub: ['Age, interests, behaviour', 'Your own data', 'Similar to best customers'], caption: 'Fig 3.11: Three targeting options' }] },
      { id: 'u3-placements', kind: 'concept', q: 'What are ad placements and how do bidding and budgets work in Facebook campaigns?',
        a: `**Placements** are where ads appear: Facebook Feed, Stories, Reels, Marketplace, Instagram Feed/Explore/Reels, Messenger, **Audience Network**. **Advantage+ (automatic) placements** let Meta spread the budget where results are cheapest.

**Budget:** **Daily** (average per day) or **Lifetime** (total over the schedule).

**Bidding strategies:** **Lowest cost** (default), **Cost cap**, **Bid cap**, **ROAS goal**.

**Billing events:** **CPM** (per 1,000 impressions), **CPC** (per click), per app install, per conversion.

Meta runs an **auction**: the winner depends on **bid, estimated action rate and ad quality**.`,
        keys: ['placements', 'Advantage+', 'daily budget', 'lifetime budget', 'bid strategy', 'CPM', 'CPC', 'auction'],
        tip: 'Where, How much, How billed.' },
      { id: 'u3-fbbudget', kind: 'numerical', q: 'A campaign spends Rs 5,000 at a CPM of Rs 125 with a CTR of 1.5%. Find impressions, clicks and cost per click.',
        a: `**Impressions = Budget ÷ CPM × 1,000**
= 5,000 ÷ 125 × 1,000 = **40,000 impressions**

**Clicks = Impressions × CTR**
= 40,000 × 1.5% = **600 clicks**

**CPC = Budget ÷ Clicks**
= 5,000 ÷ 600 = **Rs 8.33**

If 3% of clicks buy (**18 purchases**), **CPA = 5,000 ÷ 18 = Rs 278**. (All figures illustrative.)`,
        keys: ['budget ÷ CPM × 1,000', '40,000 impressions', 'impressions × CTR', '600 clicks', 'Rs 8.33', 'CPA'],
        tip: 'Impressions = money over CPM, times 1,000.', drill: 'u3-fbbudget', viz: 'metrics' },
      { id: 'u3-optimise', kind: 'process', q: 'How do you set up and optimise a Facebook campaign for better performance?',
        a: `**Setting up:** objective > audience > budget/schedule > placements > creative > publish.

**Optimising (a continuous loop):**
1. **Learning phase**: let each ad set gather about **50 conversions** before big edits.
2. **Install the Meta Pixel and Conversions API** to track actions.
3. **Monitor KPIs**: CTR, CPC, CPM, CPA, **frequency**, ROAS.
4. **Pause** weak ads, **scale** winners (increase budget gradually, 20% steps).
5. **A/B test** creative, audience, placement.
6. **Refresh creative** when **ad fatigue** (rising frequency, falling CTR) appears.
7. **Retarget** engaged users; exclude buyers.
8. **Reallocate budget** to best ad sets.`,
        keys: ['learning phase', 'Meta Pixel', 'Conversions API', 'CTR', 'CPA', 'frequency', 'A/B test', 'ad fatigue', 'scale'],
        tip: 'Track, Test, Trim, Triple the winners.',
        dg: [{ type: 'cycle', items: ['Launch', 'Measure', 'Test', 'Optimise', 'Scale'], center: 'Optimise loop', caption: 'Fig 3.12: Continuous optimisation loop' }] },
      { id: 'u3-pyq-abtest', kind: 'pyq', q: 'Describe the purpose of A/B testing in Facebook Ads.',
        a: `**A/B testing (split testing)** runs two versions of an ad that differ in **one variable**, shown to **equal, non-overlapping audience splits**, to see which performs better.

**Purpose:**
1. **Data-based decisions**, not guesses.
2. **Improve performance**: higher CTR, lower CPC/CPA.
3. **Optimise budget**: spend on the winner.
4. **Understand the audience**: which message, image or offer works.
5. **Reduce risk** before scaling.

**What to test (one at a time):** creative (image vs video), headline/copy, CTA, audience, placement, bid.

**Example:** Ad A CTR = 100 ÷ 10,000 = **1%**; Ad B = 150 ÷ 10,000 = **1.5%**; lift = (1.5 - 1) ÷ 1 = **+50%**, so B wins.

**Tool:** Ads Manager **Experiments / A/B test** feature; run at least a few days with enough budget.`,
        keys: ['two versions', 'one variable', 'equal audience', 'CTR', 'CPA', 'data-driven', 'winner', 'Experiments'],
        tip: 'One change, equal split, pick the winner.', drill: 'u3-abtest', viz: 'metrics',
        dg: [{ type: 'bars', items: [['Ad A', 1.0], ['Ad B', 1.5]], unit: '% CTR', hl: [1], caption: 'Fig 3.13: A/B test, Ad B wins (illustrative)' }] },
      { id: 'u3-pyq-adcopy', kind: 'pyq', q: 'What are the best practices for writing Facebook ad copy?',
        a: `1. **Hook first**: the first line must stop the scroll (question, number, benefit).
2. **Know the audience**: speak their language and pain points.
3. **Lead with benefits**, not features.
4. **Keep it short and clear**: one idea per ad; short sentences; the headline is about 40 characters.
5. **Strong CTA**: Shop Now, Learn More, Sign Up; make the next step obvious.
6. **Create urgency/social proof**: limited-time offers, reviews, numbers.
7. **Match visual, copy and landing page** (message match).
8. **Use emojis and formatting sparingly**; stay on-brand.
9. **Follow Meta ad policies**: no misleading claims.
10. **A/B test** variations and learn.

**Example:** "Tired of dull skin? 10,000 Indians switched to our Vitamin C serum. Shop now: 20% off today."`,
        keys: ['hook', 'benefits', 'short and clear', 'call to action', 'urgency', 'social proof', 'message match', 'A/B test'],
        tip: 'Hook, Benefit, Brief, Button.' },
      { id: 'u3-bestpractice', kind: 'list', q: 'State the best practices for Facebook marketing.',
        a: `1. **Define clear goals and audience**.
2. **Use eye-catching visuals**: high resolution, brand-consistent, faces and colour.
3. **Write compelling ad copy**.
4. **A/B test** campaigns.
5. **Monitor analytics regularly**.
6. **Optimise budget allocation**: shift money to the best ad sets.

**Conclusion:** Facebook marketing is essential for growth: effective for **awareness, engagement and conversions**, and **continuous optimisation** is the key to success.`,
        keys: ['clear goals', 'eye-catching visuals', 'compelling ad copy', 'A/B test', 'monitor analytics', 'budget allocation'],
        tip: 'Goals, Visuals, Copy, Test, Monitor, Budget.' },
      { id: 'u3-pixel', kind: 'concept', q: 'What is the Meta Pixel and how is it used for retargeting?',
        a: `The **Meta Pixel** is a **snippet of code** added to your website that records visitor actions (page view, add to cart, purchase) and sends them to Meta.

**Uses:**
1. **Track conversions** and measure ROAS.
2. Build **custom audiences** of visitors.
3. **Retarget** people who viewed a product but did not buy (**dynamic ads**).
4. Build **lookalike audiences** from buyers.
5. **Optimise delivery** towards likely buyers.

Paired with the **Conversions API** (server-side) to stay accurate after browser privacy limits and the loss of cookies.`,
        keys: ['Meta Pixel', 'code', 'website', 'conversions', 'custom audiences', 'retarget', 'lookalike', 'Conversions API'],
        tip: 'Pixel = eyes on your website.',
        dg: [{ type: 'steps', items: [{ t: 'Visitor browses site' }, { t: 'Pixel logs action' }, { t: 'Custom audience built' }, { t: 'Retarget ad shown' }, { t: 'Conversion tracked' }], perRow: 5, caption: 'Fig 3.21: Pixel-based retargeting' }] },
    ] },
    { id: 'u3-tools', title: '3.5 Power Editor, video, shops and Meta features', cards: [
      { id: 'u3-powereditor', kind: 'platform', q: 'What was Facebook Power Editor and what happened to it?',
        a: `**Facebook Power Editor** was a **Chrome-based** advanced tool for creating and managing ads in **bulk**.

**Features:** bulk create/edit many campaigns, ad sets and ads; **duplicate and import/export** in spreadsheets; manage multiple ad accounts; advanced options before they reached the normal tool.

**Merged into Ads Manager in 2018:** all Power Editor functions now live in **Meta Ads Manager** (and **Meta Business Suite** for simple posting). Bulk import/export, duplicate, and A/B tests are now built in.

| Basis | Power Editor (old) | Ads Manager (now) |
|---|---|---|
| Browser | Chrome only | Any browser, mobile app |
| Users | Advanced, agencies | Everyone |
| Status | **Retired 2018** | Current |`,
        keys: ['Power Editor', 'Chrome', 'bulk', 'import/export', 'merged', '2018', 'Ads Manager'],
        tip: 'Power Editor 2018 > folded into Ads Manager.' },
      { id: 'u3-fbvideo', kind: 'concept', q: 'Explain Facebook video marketing.',
        a: `**Facebook video marketing** uses video (organic and paid) to attract attention and tell the brand story.

**Formats:** feed video, **Stories**, **Reels**, in-stream, **Facebook Live**, video ads.

**Best practices:**
1. **Hook in the first 3 seconds**.
2. **Design for sound-off**: captions/subtitles.
3. **Vertical or square** for mobile; short (15-60 seconds).
4. Show the product in use; add a clear **CTA**.
5. Upload natively, not just YouTube links.
6. Track **3-second views, ThruPlays, watch time**, retention.

**Why:** video gets higher **engagement** than static posts and is favoured by the algorithm.`,
        keys: ['video marketing', 'Stories', 'Reels', 'Live', 'first 3 seconds', 'captions', 'vertical', 'ThruPlay', 'watch time'],
        tip: 'Hook, caption, short, CTA.' },
      { id: 'u3-shops', kind: 'platform', q: 'Explain Facebook app and shopping marketing: Shops and catalogue.',
        a: `**Facebook (and Instagram) Shops** let a business show products in a **free online store** inside Meta apps.

**Steps:**
1. Have a **Page** and a **Commerce account** in **Commerce Manager**.
2. Create a **catalogue**: product feed (title, image, price, availability) added manually, by spreadsheet/data feed or e-commerce platform (Shopify, WooCommerce).
3. Create the **Shop** with collections, colours and logo.
4. Choose checkout: **on your website** (common in India) or in-app where available.
5. Tag products in posts, Stories, Reels and **Live**.

**Catalogue ads / Advantage+ catalogue ads:** **dynamic ads** pull products from the catalogue and **retarget** viewers with the exact items viewed.

**App marketing:** **App install ads** (objective: App promotion) drive downloads and in-app actions.`,
        keys: ['Shops', 'Commerce Manager', 'catalogue', 'product feed', 'dynamic ads', 'retarget', 'checkout', 'app install ads'],
        tip: 'Catalogue feeds Shop and dynamic ads.',
        dg: [{ type: 'steps', items: [{ t: 'Commerce account' }, { t: 'Catalogue (feed)' }, { t: 'Create Shop' }, { t: 'Tag products' }, { t: 'Catalogue ads' }], perRow: 5, caption: 'Fig 3.14: Setting up Facebook/Instagram Shops' }] },
      { id: 'u3-pyq-terms', kind: 'pyq', q: 'Explain the terms: i) Facebook Avatar ii) Apps iii) Live iv) Hashtags.',
        a: `**i) Facebook Avatar:** a customisable **cartoon-style digital version of yourself** (face, hair, clothes) created in Meta. Used as **stickers** in comments, Messenger, Stories. *Marketing use:* playful, personal brand engagement; brands can create branded avatar clothing/stickers.

**ii) Apps:** **Facebook Apps** are software integrated with the platform: **Facebook, Messenger, Instagram, WhatsApp** apps, **Meta Business Suite**, **Ads Manager** app, plus third-party apps (games, quizzes, login). *Marketing use:* manage Pages on the go, reach users in-app, **app install ads**.

**iii) Live:** **Facebook Live** broadcasts **real-time video** to followers; notifies them; viewers comment live. *Marketing use:* product launches, Q&A, events, behind the scenes; saved afterwards for reuse.

**iv) Hashtags:** a **#keyword** that groups posts by topic and aids **discovery**. Types: **branded** (#JustDoIt), **trending**, **niche**. *Use* 3-5 relevant tags; track campaign conversation.

| Term | One-line marketing value |
|---|---|
| Avatar | Fun personal identity and engagement |
| Apps | Management and reach |
| Live | Real-time trust and engagement |
| Hashtags | Discovery and campaign tracking |`,
        keys: ['Facebook Avatar', 'cartoon', 'stickers', 'Apps', 'Messenger', 'Live', 'real-time video', 'Hashtags', 'branded hashtag', 'discovery'],
        tip: 'Avatar = face, Apps = tools, Live = now, Hashtag = find.' },
      { id: 'u3-live', kind: 'method', q: 'How can a business use Facebook Live for marketing?',
        a: `1. **Plan**: topic, date, host, script outline; **announce** in advance with a post/event.
2. **Test** internet, lighting, audio.
3. **Go live** from the Page (mobile app or Live Producer on desktop); write a catchy title.
4. **Engage**: greet viewers, read comments, answer questions, run a poll or giveaway.
5. **Show a CTA**: link, discount code, tagged products from the Shop.
6. **Wrap up**, thank viewers.
7. **Reuse**: the replay stays on the Page; clip highlights for Reels.
8. **Review Insights**: peak viewers, watch time, comments.

**Ideas:** launches, Q&A, tutorials, event coverage, **live shopping**.`,
        keys: ['plan', 'announce', 'go live', 'engage', 'Q&A', 'call to action', 'replay', 'Insights', 'live shopping'],
        tip: 'Plan, Promote, Perform, Post-analyse.' },
      { id: 'u3-hashtags', kind: 'list', q: 'Explain hashtag strategy for social media and Facebook/Instagram.',
        a: `A **hashtag** (#) turns a word into a clickable topic feed.

**Types:**
- **Branded**: owned by you (#ShareACoke).
- **Trending**: current events/trends (use only if relevant).
- **Niche/community**: specific interests (#PuneFoodie).
- **Campaign**: tied to one promotion.

**Best practices:**
1. **Relevant** tags only; research what the audience follows.
2. **Mix** broad and niche; **3-5** on Facebook, a few more on Instagram.
3. Short, memorable, **no spaces or punctuation**; capitalise words (#DigitalMarketing).
4. Check for **unintended meanings**.
5. **Track** performance (reach, usage) in Insights.`,
        keys: ['branded hashtag', 'trending', 'niche', 'campaign hashtag', 'relevant', '3-5', 'track', 'discovery'],
        tip: 'Branded, Trending, Niche, Campaign.' },
      { id: 'u3-instagram', kind: 'concept', q: 'Explain Instagram marketing and how it relates to Facebook marketing.',
        a: `**Instagram** is Meta's **visual-first** platform, strong for **storytelling**, **influencers** and **Gen Z/millennials**.

**Tools:** **Feed posts, Stories, Reels, Live, Guides, Shopping tags, DMs, Collabs**.

**Ads:** run from the **same Meta Ads Manager** as Facebook; the same campaign, audience and creative setup, with **Instagram placements** (Feed, Stories, Reels, Explore).

| Basis | Facebook | Instagram |
|---|---|---|
| Strength | Community, Groups, broad ages | Visuals, influencers, younger users |
| Content | Text, links, video | Images, Reels, Stories |
| Shopping | Shops | Shops, product tags |

**Tips:** consistent aesthetic, bio link, hashtags, **Reels**, influencer collaborations.`,
        keys: ['visual', 'Stories', 'Reels', 'influencers', 'Ads Manager', 'placements', 'shopping tags', 'hashtags'],
        tip: 'One Ads Manager, two audiences.' },
    ] },
    { id: 'u3-yt', title: '3.6 YouTube marketing', cards: [
      { id: 'u3-yt-account', kind: 'platform', q: 'How do you set up a YouTube business (Brand) account from a personal Google account?',
        a: `A YouTube channel belongs to a **Google account**. For business, create a **Brand Account** so the channel carries the **business name** and can have **multiple managers**.

1. **Sign in** with your **personal Google account** (or create one).
2. Click your profile picture > **Create a channel** (or Settings > Add or manage channel).
3. Choose **Use a custom name** to create a **Brand Account**; enter the **business name**.
4. Upload **profile picture (logo)** and **banner**.
5. Add **description, links, contact email**, keywords.
6. Verify the channel (phone) to enable longer videos and custom thumbnails.
7. **Add managers** (Owner / Manager / Editor) without sharing passwords.
8. Upload the first video; build **playlists** and a channel trailer.

Use **YouTube Studio** for uploading, analytics, monetisation.`,
        keys: ['personal Google account', 'Brand Account', 'create a channel', 'custom name', 'logo and banner', 'description', 'verify', 'multiple managers', 'YouTube Studio'],
        tip: 'Personal Google > Brand Account > Brand it > Add managers.',
        dg: [{ type: 'steps', items: [{ t: 'Sign in (Google)' }, { t: 'Create channel' }, { t: 'Custom name = Brand' }, { t: 'Logo, banner, About' }, { t: 'Verify, add managers' }, { t: 'Upload videos' }], perRow: 3, caption: 'Fig 3.15: YouTube Brand Account setup' }] },
      { id: 'u3-yt-ypp', kind: 'table', q: 'State the YouTube Partner Programme (YPP) eligibility rules.',
        a: `The **YouTube Partner Programme (YPP)** lets creators earn from ads, memberships and more.

| Tier | Subscribers | Watch/views requirement | Earn from |
|---|---|---|---|
| **Full (ad revenue)** | **1,000** | **4,000 public watch hours in the last 12 months** OR **10 million public Shorts views in 90 days** | Ads, Shorts feed revenue, memberships, Super Chat, Shopping |
| **Early (fan funding)** | **500** | 3 public uploads in 90 days and **3,000 watch hours** (12 months) OR **3 million Shorts views** (90 days) | Channel memberships, Super Chat, Super Stickers, Shopping |

**Also required:** follow monetisation policies, live in an eligible country, **2-step verification**, linked **AdSense** account, no active Community Guidelines strikes.`,
        keys: ['1,000 subscribers', '4,000 watch hours', '12 months', '10 million Shorts views', '90 days', '500 subscribers', 'fan funding', 'AdSense', '2-step verification'],
        tip: '1K subs + 4K hours; or 10M Shorts in 90 days; 500 = fan funding.', drill: 'u3-ypp', viz: 'social',
        dg: [{ type: 'matrix', rows: ['Fan funding (early)', 'Ad revenue (full)'], cols: ['Subscribers', 'Watch hrs (12 mo)', 'or Shorts views (90 d)'], cells: [['500', '3,000', '3M'], ['1,000', '4,000', '10M']], hl: [[1, 0], [1, 1]], caption: 'Fig 3.16: YPP thresholds (fan-funding tier also needs 3 uploads in 90 days)' }] },
      { id: 'u3-yt-money', kind: 'concept', q: 'Explain YouTube monetisation: revenue sources, AdSense and the revenue share.',
        a: `**Monetisation** = earning money from the channel after joining **YPP**.

**Revenue sources:**
1. **Ad revenue** (display, overlay, video ads) shown on videos.
2. **Shorts feed** revenue pool.
3. **Channel memberships** (monthly paid perks).
4. **Super Chat / Super Stickers / Super Thanks** during live and videos.
5. **YouTube Premium** revenue share.
6. **Shopping**/affiliate and **brand sponsorships** (outside YouTube).

**AdSense:** Google's payments system; you **link an AdSense account** to receive payments (after reaching the payment threshold, about USD 100).

**Revenue share:** for **long-form** videos the creator gets **55%** and YouTube **45%**. (Shorts: creator pool share of 45% of allocated revenue.)

**Example:** Rs 1,00,000 ad revenue on long-form > creator Rs **55,000**.`,
        keys: ['YPP', 'ad revenue', 'memberships', 'Super Chat', 'AdSense', '55%', '45%', 'Shorts', 'brand sponsorships'],
        tip: 'Creator keeps 55%.', viz: 'social' },
      { id: 'u3-yt-rpm', kind: 'formula', q: 'What is RPM on YouTube? Calculate creator earnings with the 55% share.',
        a: `**RPM (Revenue Per Mille)** = estimated **creator revenue per 1,000 video views** (all sources).

**RPM = Estimated revenue ÷ Views × 1,000**

(Differs from **CPM**, which is what the **advertiser** pays per 1,000 **ad impressions**.)

**Example:** advertiser spend attributable = Rs 2,00,000 on 1,000,000 views. Creator share (55%) = **Rs 1,10,000**. RPM = 1,10,000 ÷ 10,00,000 × 1,000 = **Rs 110**.

| Item | Value |
|---|---|
| Gross ad revenue | Rs 2,00,000 |
| Creator 55% | Rs 1,10,000 |
| YouTube 45% | Rs 90,000 |
| RPM | Rs 110 |

RPM varies by **niche**, **country**, **season** and **video length**.`,
        keys: ['RPM', 'revenue per mille', 'views × 1,000', '55%', 'CPM', 'Rs 110', 'niche'],
        tip: 'RPM is what I earn; CPM is what they pay.', drill: 'u3-yt', viz: 'social' },
      { id: 'u3-yt-ads', kind: 'table', q: 'Explain the types of YouTube ads.',
        a: `| Format | Description | Notes |
|---|---|---|
| **Skippable in-stream** | Plays before/during/after videos; viewer can **skip after 5 seconds** | Pay on **CPV** (30 s or interaction) |
| **Non-skippable in-stream** | **Cannot be skipped**; about 15-20 seconds | Pay by **CPM**; awareness |
| **Bumper ads** | **Up to 6 seconds**, non-skippable | **CPM**; short reminder messages |
| **In-feed video ads** | Thumbnail + text in **search results, Home, Watch Next** | Pay **per click** to watch; discovery |
| **Shorts ads** | Full-screen vertical ads between **Shorts** | Mobile, Gen Z |
| **Masthead ads** | Large banner/video at the **top of YouTube home** (reserved, **CPM/CPD**) | Mass reach, launches |

Also: **Demand Gen** campaigns, **outstream**, **overlay** ads.

Campaign setup is in **Google Ads**; targeting by demographics, interests, keywords, remarketing.`,
        keys: ['skippable in-stream', 'skip after 5 seconds', 'non-skippable', 'bumper', '6 seconds', 'in-feed', 'Shorts ads', 'masthead', 'CPV', 'Google Ads'],
        tip: 'Skip, Stuck, Bumper, Feed, Shorts, Masthead.',
        dg: [{ type: 'hub', center: 'YouTube ads', items: ['Skippable', 'Non-skippable', 'Bumper', 'In-feed', 'Shorts', 'Masthead'], sub: ['Skip at 5 s', '15-20 s', '6 s', 'Feeds', 'Vertical', 'Home top'], caption: 'Fig 3.17: YouTube ad formats' }] },
      { id: 'u3-yt-run', kind: 'method', q: 'How do you run a YouTube ad campaign?',
        a: `1. **Upload** the video (public or unlisted) to your channel.
2. **Link** the channel to **Google Ads**.
3. Create a **campaign**: objective (sales, leads, traffic, awareness) and type (Video / Demand Gen).
4. Choose **ad format** (skippable, bumper, in-feed, Shorts).
5. Set **budget** and **bidding** (CPV, CPM, target CPA).
6. **Target** audience: demographics, interests, keywords, topics, placements, **remarketing**.
7. Add **headline, CTA button** and final URL.
8. **Launch**, then watch **views, view rate, CTR, CPV, conversions** and refine.

**Tips:** make the first **5 seconds** compelling, show the brand early.`,
        keys: ['upload', 'Google Ads', 'objective', 'ad format', 'budget', 'CPV', 'targeting', 'remarketing', 'CTA', 'view rate'],
        tip: 'Upload, Link, Format, Budget, Target, Launch.' },
      { id: 'u3-yt-analytics', kind: 'list', q: 'Explain the key YouTube Analytics metrics.',
        a: `**YouTube Studio > Analytics** has tabs: Overview, Content, Audience, Revenue.

| Metric | Meaning |
|---|---|
| **Views** | Times a video was watched |
| **Watch time** | Total minutes/hours watched; key ranking signal |
| **CTR** (impressions click-through rate) | % of thumbnail impressions that became views |
| **Average view duration** | Average time each viewer watched |
| **Audience retention** | Graph of the % viewers remaining at each moment; find drop-offs |
| **Traffic sources** | Where viewers come from: search, suggested, browse, external, Shorts |
| **Demographics** | Age, gender, country, device of viewers |
| **RPM** | Revenue per 1,000 views |

Use **retention** to fix intros; use **CTR** to improve thumbnails and titles.`,
        keys: ['views', 'watch time', 'CTR', 'average view duration', 'audience retention', 'traffic sources', 'demographics', 'RPM'],
        tip: 'Views, Watch, Click, Duration, Retention, Traffic, Demographics, RPM.',
        dg: [{ type: 'hub', center: 'YouTube Analytics', items: ['Views', 'Watch time', 'CTR', 'Avg view duration', 'Retention', 'Traffic sources', 'Demographics', 'RPM'], caption: 'Fig 3.18: Key YouTube Analytics metrics' }] },
      { id: 'u3-yt-growth', kind: 'list', q: 'How can a brand grow and optimise its YouTube channel?',
        a: `1. **Keyword research** for titles, descriptions and tags (YouTube is the **second-largest search engine**).
2. **Thumbnails and titles** that earn clicks (high CTR).
3. **Strong first 15 seconds** to improve retention.
4. **Playlists** and **end screens/cards** to chain videos and raise watch time.
5. **Consistent upload schedule** and series.
6. **Shorts** for discovery, long-form for depth.
7. **Captions** and chapters.
8. **Community tab**, comments replies, collaborations.
9. Review **Analytics** and repeat what works.`,
        keys: ['keyword research', 'thumbnails', 'retention', 'playlists', 'end screens', 'upload schedule', 'Shorts', 'analytics'],
        tip: 'Find, Click, Keep, Chain, Repeat.' },
      { id: 'u3-yt-shorts', kind: 'compare', q: 'Compare YouTube Shorts and long-form videos for marketing.',
        a: `| Basis | **Shorts** | **Long-form** |
|---|---|---|
| Length | Up to 3 minutes, vertical | Any length, mostly horizontal |
| Purpose | **Discovery**, quick reach | **Depth**, trust, tutorials, search |
| Where shown | Shorts feed | Home, search, suggested |
| Monetisation | Shorts feed revenue pool; YPP via **10M views in 90 days** | **55%** ad revenue share; YPP via 4,000 watch hours |
| Metrics | Views, viewed vs swiped away | Watch time, retention, CTR |

**Best use:** Shorts to attract, long-form to convert and retain.`,
        keys: ['vertical', 'discovery', 'depth', 'watch time', '55%', '10M views', 'Shorts feed', 'long-form'],
        tip: 'Shorts attract, long-form retains.' },
    ] },
    { id: 'u3-case', title: '3.7 Case study: global brand, B2C and B2B', cards: [
      { id: 'u3-case-global', kind: 'case', q: 'Case study: Social-media-driven digital marketing strategy of a global brand serving both B2C and B2B customers.',
        a: `*Illustrative case: "TechNova", a fictional global electronics and cloud-software company. All numbers are illustrative.*

**Objective:**
- B2C: raise awareness and sales of its consumer devices; B2B: generate qualified leads for its cloud services.

**Strategy:**
- **Split by audience:** consumers on **Instagram, YouTube, Facebook**; businesses on **LinkedIn** and YouTube.
- **Content pillars:** entertaining product videos/Reels (B2C); **thought leadership**, case studies, webinars (B2B).
- **Paid + organic**, **influencers** for B2C, **employee advocacy** for B2B.

**Execution:**
1. Facebook/Instagram **carousel and Shops** ads for devices with **lookalike** audiences.
2. YouTube **unboxing and tutorial** videos, **bumper/in-stream** ads.
3. LinkedIn **lead-gen forms** with a white paper, **job-title targeting**.
4. **Live** launch events; hashtag #TechNovaLaunch.
5. Social customer care team with 1-hour reply SLA.

**Results (illustrative):** B2C engagement rate 4.2%; ROAS 4.5; B2B 1,200 leads, cost per lead down 30%.

**Key takeaways:** one brand, **two voices**; right platform per audience; track different KPIs (ROAS vs cost per lead); **integrate** paid, organic and service.`,
        keys: ['objective', 'strategy', 'execution', 'results', 'B2C', 'B2B', 'LinkedIn', 'Instagram', 'thought leadership', 'lookalike', 'key takeaways'],
        tip: 'One brand, two voices, right platform.',
        dg: [{ type: 'hub', center: 'Global brand', items: ['B2C: Instagram', 'B2C: Facebook Shops', 'B2C: YouTube', 'B2B: LinkedIn', 'B2B: webinars', 'Social care'], caption: 'Fig 3.19: One brand, B2C and B2B social mix' }] },
      { id: 'u3-case-template', kind: 'method', q: 'Present a social media campaign case study using the standard template (Objective, Strategy, Results, Key takeaways).',
        a: `A case answer follows **four (five) headings**:

1. **Company/campaign**: name, industry, platforms.
2. **Objective**: SMART goal, e.g. +30% leads in 3 months.
3. **Strategy**: audience, platform choice, content pillars, budget, influencers.
4. **Execution** (optional): what was posted, ad formats, timeline.
5. **Results**: **KPIs** vs target (reach, engagement rate, CTR, conversions, ROAS).
6. **Key takeaways**: lessons, what to repeat, what to change.

**Tip:** quote numbers, and label illustrative figures.`,
        keys: ['objective', 'strategy', 'execution', 'results', 'key takeaways', 'KPIs'],
        tip: 'O-S-R-K: Objective, Strategy, Results, Key takeaways.',
        dg: [{ type: 'steps', items: [{ t: 'Objective' }, { t: 'Strategy' }, { t: 'Execution' }, { t: 'Results' }, { t: 'Key takeaways' }], perRow: 5, caption: 'Fig 3.20: Case study template' }] },
      { id: 'u3-ex-zomato', kind: 'example', q: 'Give an Indian brand example of effective social media marketing.',
        a: `**Zomato** (food delivery, India) is known for **witty, trend-based** social content, especially on **X** and **Instagram**.

- **Brand voice:** humorous, conversational, quick to join **trends** and memes.
- **Engagement:** replies to users; push notifications turned into viral jokes.
- **Result (qualitative):** high organic reach and **brand recall** at very low media cost.

**Other examples:** **Nykaa** (beauty tutorials, influencers), **Amul** (topical cartoons, 'Amul girl'), **boAt** (youth influencers, cricketers).

**Lesson:** a **distinct tone of voice** plus timely content builds engagement without big ad spend.`,
        keys: ['Zomato', 'tone of voice', 'trends', 'engagement', 'organic reach', 'brand recall', 'Amul'],
        tip: 'Tone of voice + timing = viral.' },
    ] },
  ],
});
