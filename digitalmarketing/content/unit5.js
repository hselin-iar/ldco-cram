/* Unit 5: Emerging Trends in Digital Marketing. Sources: SYLLABUS.md (Unit V); no slides or question bank, written from standard textbook knowledge (Ahuja; Ryan & Jones; Kamat & Kamat; Seema Gupta). */
window.CRAM = window.CRAM || [];
window.CRAM.push({
  unit: 5, title: 'Emerging Trends in Digital Marketing',
  cheat: [
    ['OTT', 'Over-the-top: video streamed over the internet, bypassing cable/DTH (Netflix, Disney+ Hotstar/JioHotstar, Prime Video, SonyLIV).'],
    ['AVOD / SVOD / TVOD', 'Ad-supported free / Subscription / Transactional (pay per title). Advertising lives mainly on AVOD and hybrid tiers.'],
    ['Connected TV (CTV)', 'TV set connected to the internet (smart TV, Fire TV, Chromecast); ads targeted like digital, seen on the big screen.'],
    ['CPCV', 'Cost per completed view = Cost ÷ Completed views. Video completion rate (VCR) = Completed ÷ Impressions × 100.'],
    ['Mobile ad formats', 'Banner, interstitial, native, rewarded video, in-app video, app-install, SMS, push, WhatsApp.'],
    ['Geofencing', 'Virtual boundary around a place; entering it triggers a location-based ad or notification.'],
    ['Voice search', 'Spoken queries (Google Assistant, Siri, Alexa): conversational, long-tail, question-based, local, answered from featured snippets.'],
    ['Voice SEO', 'Conversational long-tail keywords, FAQ content, featured snippets, schema, local SEO/Google Business Profile, fast mobile site.'],
    ['Visual search', 'Search by image, not text (Google Lens, Pinterest Lens). Image SEO: alt text, file names, quality images, schema.'],
    ['Chatbot', 'Software that converses with users by text/voice. Rule-based (scripted flows) vs AI/NLP-based (understands intent).'],
    ['WhatsApp Business bot', 'Automated replies, catalogue, order updates and templates via WhatsApp Business app/API; opt-in required.'],
    ['Affiliate marketing', 'Performance-based: merchant pays an affiliate a commission for each sale/lead/click they drive.'],
    ['Affiliate parties', 'Merchant (advertiser), Affiliate (publisher), Network (optional intermediary), Customer.'],
    ['CPS / CPL / CPC', 'Cost per sale (commission %), cost per lead (sign-up), cost per click (traffic).'],
    ['Commission', 'Commission = Sales revenue × Commission rate %.'],
    ['Influencer tiers', 'Nano 1K-10K, Micro 10K-100K, Macro 100K-1M, Mega 1M+ followers (approx. convention).'],
    ['Cost per engagement', 'CPE = Fee ÷ (Followers × Engagement rate).'],
    ['ASCI influencer rules', 'India: disclose material connection clearly (#ad, #sponsored, #collaboration, #partnership), upfront, in the same language; no misleading claims.'],
    ['AI personalisation', 'Using ML on user data to tailor content, offers, products and timing to each person (recommendations, dynamic emails).'],
    ['Short-form video', 'Vertical videos under about 90 seconds: Instagram Reels, YouTube Shorts, TikTok-style; high reach, discovery driven by algorithm.'],
    ['Social commerce', 'Buying and selling inside social platforms (Instagram Shop, Facebook Shops, live shopping, WhatsApp catalogue).'],
    ['Data-driven marketing', 'Decisions guided by data: first-party data, analytics (descriptive, diagnostic, predictive, prescriptive), testing.'],
    ['First-party data', 'Data a brand collects directly from its own customers with consent (CRM, site, app, purchases).'],
    ['Cookieless future', 'Phase-out/limits on third-party cookies (Safari, Firefox block; Chrome moved to user choice) pushes brands to first-party data, contextual ads, consent.'],
    ['DPDP Act 2023', 'India: consent-based processing, data principal rights, data fiduciary duties, notice, children\'s data safeguards, penalties.'],
    ['GDPR', 'EU law (2018): lawful basis, explicit consent, right to access/erasure, data portability, fines up to 4% of global turnover or €20M.'],
    ['Interactive marketing', 'Two-way engagement: quizzes, polls, contests, AR try-ons, calculators, shoppable video.'],
    ['Omnichannel', 'One seamless, consistent customer experience across all channels and devices (vs multichannel, which is siloed).'],
  ],
  checklist: [
    'Start with a one-line definition of the trend, then say how it works.',
    'Give benefits AND challenges/limitations: examiners award marks for balance.',
    'Quote a real, well-known example (Netflix, Amazon Associates, Nykaa, Zomato, Lenskart, Spotify) and state the general practice if unsure of a figure.',
    'Use tables for comparisons (AVOD vs SVOD, rule-based vs AI chatbot, nano vs mega influencer).',
    'For metric questions write the formula, substitute, and state the unit (₹, %).',
    'Mention India specifics: ASCI guidelines, DPDP Act 2023, UPI/WhatsApp, vernacular content.',
    'For privacy answers link consent, first-party data and cookieless targeting together.',
    'Use diagrams (process flow, cycle) where they save words, and bold the key terms.',
    'End with a one-line conclusion tying the trend to customer-centric marketing.',
  ],
  topics: [
    { id: 'u5-ott', title: '5.1 OTT platforms and OTT advertising', cards: [
      { id: 'u5-ott-def', kind: 'def', q: 'What are OTT platforms? Explain how they work and why they matter to marketers.',
        a: `**OTT (Over-the-Top)** platforms deliver **video/audio content directly over the internet**, bypassing traditional **cable, DTH or broadcast** distribution. The viewer needs only an internet connection and a device.

- **How it works:** content is hosted on servers/**CDN** and **streamed** to phone, laptop, smart TV or stick through an app.
- **Examples:** Netflix, Amazon Prime Video, Disney+ Hotstar (JioHotstar), SonyLIV, ZEE5, YouTube.
- **Why it matters:** audiences are shifting from linear TV to **on-demand**, mobile-first viewing, with **first-party viewer data** that allows **targeted** ads.
- **Challenges:** audience is **fragmented** across apps, **ad-free premium tiers** reduce ad reach, measurement is not standardised.`,
        keys: ['over-the-top', 'internet', 'bypass cable', 'streaming', 'on-demand', 'targeted ads', 'fragmented'],
        tip: 'OTT = content goes OVER the (cable) TOP.',
        dg: [{ type: 'steps', items: [{ t: 'Content owner', sub: 'film/series' }, { t: 'Platform + CDN', sub: 'hosts and streams' }, { t: 'Internet', sub: 'broadband/4G/5G' }, { t: 'Viewer device', sub: 'phone, smart TV' }], perRow: 4, caption: 'Fig 5.1: How OTT delivers content' }] },
      { id: 'u5-ott-models', kind: 'compare', q: 'Distinguish between AVOD, SVOD and TVOD with examples.',
        a: `OTT platforms earn money through three business models (many platforms mix them: **hybrid**).

| Basis | AVOD | SVOD | TVOD |
|---|---|---|---|
| Full form | **Advertising** Video on Demand | **Subscription** Video on Demand | **Transactional** Video on Demand |
| User pays | **Nothing** (watches ads) | **Fixed fee** per month/year | **Per title** (rent or buy) |
| Revenue | **Advertisers** | Subscribers | Individual purchases |
| Examples | YouTube, MX Player, Pluto TV | Netflix, Prime Video, Disney+ Hotstar | Apple TV store, Google Play Movies, Prime Video rentals |
| Marketer's use | **Direct ad inventory** | Branded content, limited ads (ad tiers) | Rarely ads |`,
        keys: ['advertising video on demand', 'subscription', 'transactional', 'pay per title', 'free with ads', 'hybrid'],
        tip: 'A = Ads, S = Subscribe, T = Transaction (pay per title).',
        dg: [{ type: 'hub', center: 'OTT revenue models', items: ['AVOD', 'SVOD', 'TVOD', 'Hybrid'], sub: ['free, ads', 'monthly fee', 'rent / buy', 'ad tier + plans'], caption: 'Fig 5.2: OTT monetisation models' }] },
      { id: 'u5-ott-ads', kind: 'concept', q: 'Explain OTT advertising and connected TV (CTV) advertising: formats, benefits and challenges.',
        a: `**OTT advertising** places video ads inside streaming content; **Connected TV (CTV)** advertising delivers them on **internet-connected televisions** (smart TV, Fire TV stick, Chromecast).

**Formats:** pre-roll, mid-roll, post-roll video ads, **pause ads**, sponsorships, banner/overlay and **shoppable** ads, and **branded content**.

**Benefits**
- **Precise targeting** by demographics, interest, location and device (unlike broadcast TV).
- **Measurable:** impressions, **video completion rate**, CPM, CPCV.
- **Big-screen, lean-back** attention with high completion rates.
- Reaches **cord-cutters** that TV ads miss.

**Challenges:** fragmented platforms, **ad-free subscriptions**, ad fraud, no common measurement, high production quality needed.`,
        keys: ['pre-roll', 'mid-roll', 'connected tv', 'targeting', 'completion rate', 'cord-cutters', 'fragmented'],
        tip: 'OTT = the content; CTV = the screen.', viz: 'buying' },
      { id: 'u5-ott-india', kind: 'example', q: 'Describe the Indian OTT landscape and how a brand can use it. Give an example.',
        a: `India is one of the world's largest OTT markets, driven by **cheap mobile data**, **smartphones**, and **regional content**.

- **Major players:** Disney+ Hotstar/JioHotstar (cricket, **IPL streaming**), Netflix, Amazon Prime Video, SonyLIV, ZEE5, JioCinema, plus **regional** platforms and free YouTube/MX Player (AVOD).
- **Trend:** **vernacular** (Tamil, Telugu, Bengali, Marathi) content and **mobile-only** plans.
- **Brand use:** advertisers run **video ads during live cricket** streams, with **targeting by city, age and device**, and also **branded content/integrations** in web series.
- **Example:** during IPL streaming, a consumer-goods or auto brand buys CTV and mobile video ad slots, then measures **reach and completed views** instead of TV-style guesses.

**Takeaway:** OTT blends TV's emotional impact with digital's **targeting and measurement**.`,
        keys: ['cheap mobile data', 'ipl', 'vernacular', 'avod', 'targeting', 'branded content', 'completed views'],
        tip: 'Data + cricket + regional = Indian OTT.' },
      { id: 'u5-ott-cpcv', kind: 'numerical', q: 'A brand buys 100,000 impressions of an OTT pre-roll ad at a CPM of ₹400 with an 80% video completion rate. Find the cost and the cost per completed view.',
        a: `**Formulae:** **Cost = Impressions ÷ 1000 × CPM**; **Completed views = Impressions × VCR**; **CPCV = Cost ÷ Completed views**.

1. Cost = 100,000 ÷ 1000 × ₹400 = **₹40,000**
2. Completed views = 100,000 × 80% = **80,000**
3. CPCV = 40,000 ÷ 80,000 = **₹0.50**

A higher **completion rate** lowers CPCV for the same CPM, which is why CPCV is the preferred OTT metric.`,
        keys: ['cpm', '÷ 1000', '₹40,000', '80,000', 'cpcv', '₹0.50', 'completion rate'],
        tip: 'CPCV = Cost ÷ Completed views.', drill: 'u5-ott', viz: 'metrics' },
      { id: 'u5-ott-pyq', kind: 'pyq', q: 'Write short notes on OTT advertising.',
        a: `**Meaning:** **OTT advertising** is paid video advertising shown within **internet-streamed** content, on phones, laptops and **connected TVs**, instead of cable/DTH.

**Models:** **AVOD** (free with ads), **SVOD** (subscription, now with **ad-supported tiers**), **TVOD** (pay per title; few ads).

**Formats:** pre-roll, mid-roll, pause ads, sponsorships, **branded content** and shoppable ads.

**Benefits**
1. **Targeted** by age, location, interest, device.
2. **Measurable** (impressions, **completion rate**, CPCV).
3. Reaches **cord-cutters** and young audiences.
4. Mobile-first and regional-language reach in India.

**Challenges:** fragmented audience, ad-free plans, measurement gaps, ad fraud.

**Example:** brands advertising during **live cricket streaming** on Indian OTT apps.

**Conclusion:** OTT advertising combines **TV-like impact** with **digital precision**.`,
        keys: ['avod', 'svod', 'connected tv', 'targeted', 'completion rate', 'branded content', 'cord-cutters'],
        tip: 'Meaning, models, formats, benefits, challenges, example.' },
    ] },

    { id: 'u5-mobile', title: '5.2 Mobile advertising', cards: [
      { id: 'u5-mob-def', kind: 'concept', q: 'What is mobile advertising? Explain its formats, benefits and challenges.',
        a: `**Mobile advertising** is promotion delivered to users on **smartphones and tablets**, via **mobile web, apps, SMS and messaging platforms**.

**Formats**
- **Banner** (small strip), **interstitial** (full-screen between screens), **native** (blends with content)
- **Rewarded video** (watch an ad to earn in-app reward), **in-app video**
- **App-install ads**, **push notifications**, **SMS** and **WhatsApp** messages

**Benefits:** personal and **always-on** device, **location** and behaviour targeting, **huge reach** in India, instant action (call, tap, install).

**Challenges:** **small screen**, **ad blockers**, **banner blindness**, app **privacy** limits (opt-in tracking), **ad fraud**/fake installs.`,
        keys: ['smartphones', 'banner', 'interstitial', 'native', 'rewarded video', 'push notifications', 'ad fraud'],
        tip: 'BINR: Banner, Interstitial, Native, Rewarded.',
        dg: [{ type: 'hub', center: 'Mobile ad formats', items: ['Banner', 'Interstitial', 'Native', 'Rewarded video', 'App install', 'SMS / WhatsApp'], sub: ['strip', 'full screen', 'blends in', 'ad for reward', 'download', 'direct msg'], caption: 'Fig 5.3: Common mobile ad formats' }] },
      { id: 'u5-mob-app', kind: 'concept', q: 'Explain app-install ads and in-app advertising.',
        a: `**App-install ads** push users to **download an app**. They appear on Google (**App campaigns**/UAC), Meta (Facebook/Instagram) and ad networks, and link straight to **Play Store/App Store**.

- **Pricing:** **CPI (cost per install)**, or CPA for an in-app action (registration, first purchase).
- **Goal:** installs, then **retention** and **lifetime value**, not installs alone.

**In-app advertising** shows ads **inside other apps** (games, news, utilities): banner, interstitial, rewarded video, native.
- **Benefits:** targeted, engaged audience, high-impact full-screen formats.
- **Challenges:** low-quality or **fake installs**, user irritation, **tracking limits** after privacy changes.

**Example:** a food-delivery or fintech app running install campaigns during IPL season.`,
        keys: ['app-install', 'cost per install', 'play store', 'in-app', 'rewarded video', 'retention', 'fake installs'],
        tip: 'Install is not the goal; retention is.',
        dg: [{ type: 'steps', items: [{ t: 'See ad', sub: 'in app / feed' }, { t: 'Tap', sub: 'click' }, { t: 'Store page', sub: 'Play / App Store' }, { t: 'Install', sub: 'CPI counted' }, { t: 'Open + act', sub: 'retention, LTV' }], perRow: 5, caption: 'Fig 5.4: App-install funnel' }] },
      { id: 'u5-mob-loc', kind: 'concept', q: 'Explain location-based advertising and geofencing with an example.',
        a: `**Location-based advertising** targets users by **where they are** (GPS, Wi-Fi, mobile network, IP).

- **Geofencing:** a **virtual boundary** around a place (store, mall, stadium). When a user **enters** it, an ad, **push notification** or offer is triggered.
- **Geotargeting:** ads for a region/city/PIN code. **Proximity** marketing uses beacons/Bluetooth.

**Example:** a coffee chain sends "**20% off in the next hour**" to users within 500 m of an outlet.

**Benefits:** **relevance**, **higher footfall**, measurable store visits.
**Challenges:** **privacy**, needs **location permission** and consent, battery, accuracy.

Under **DPDP/GDPR**, location is personal data so **consent** must be clear.`,
        keys: ['geofencing', 'virtual boundary', 'gps', 'push notification', 'footfall', 'location permission', 'consent'],
        tip: 'Geofence = a fence you cannot see that rings the till.',
        dg: [{ type: 'steps', items: [{ t: 'Draw geofence', sub: 'around outlet' }, { t: 'User enters', sub: 'location ON' }, { t: 'Trigger', sub: 'push / ad' }, { t: 'Visit + sale', sub: 'measure' }], perRow: 4, caption: 'Fig 5.5: Geofencing flow' }] },
      { id: 'u5-mob-msg', kind: 'concept', q: 'Explain SMS and WhatsApp marketing. What are their benefits and rules?',
        a: `**SMS marketing:** short promotional or **transactional** texts (offers, **OTP**, delivery updates) sent to a mobile number. In India it runs through **DLT-registered** sender IDs and templates under **TRAI** rules, with **DND** preferences respected.

**WhatsApp marketing:** using **WhatsApp Business** app/API to send **catalogues**, **order updates**, offers and **chatbot** replies.

| Basis | SMS | WhatsApp |
|---|---|---|
| Content | Text only, ~160 chars | Rich: images, video, buttons, catalogue |
| Reach | Any phone | Smartphone with internet |
| Cost | Per SMS | Per conversation/template |
| Rules | **TRAI DLT**, DND | **Opt-in** and approved **templates** |

**Benefits:** very high **open rates**, personal, direct, cheap. **Challenges:** spam complaints, **opt-in** needed, over-messaging.`,
        keys: ['sms', 'whatsapp business', 'opt-in', 'dlt', 'templates', 'catalogue', 'open rates'],
        tip: 'SMS = reach everyone; WhatsApp = rich + two-way.' },
      { id: 'u5-mob-pyq', kind: 'pyq', q: 'Explain mobile advertising and its formats.',
        a: `**Meaning:** **Mobile advertising** is promotion delivered through **smartphones and tablets** (mobile web, apps, SMS, messaging).

**Formats:** banner, **interstitial**, **native**, **rewarded video**, in-app video, **app-install ads**, push, **SMS**, **WhatsApp**.

**Targeting:** demographics, interests, device, and **location (geofencing)**.

**Pricing:** CPM, CPC, **CPI** (cost per install), CPA.

**Benefits:** personal, always-on device, huge reach, location relevance, instant action.
**Challenges:** small screen, ad blockers, **banner blindness**, tracking limits, fake installs, privacy and consent.

**Example:** a food-delivery app uses **geofenced** push offers near restaurants and **install ads** during cricket season.

**Conclusion:** mobile is the **first screen**, so campaigns must be mobile-first.`,
        keys: ['smartphones', 'interstitial', 'native', 'rewarded video', 'app-install', 'geofencing', 'cpi', 'consent'],
        tip: 'Meaning, formats, targeting, pricing, pros/cons.' },
    ] },

    { id: 'u5-search', title: '5.3 Voice search and visual search', cards: [
      { id: 'u5-voice-def', kind: 'concept', q: 'What is voice search? Explain how it differs from typed search and why it matters.',
        a: `**Voice search** lets users **speak** a query to an assistant (**Google Assistant, Siri, Alexa**) or phone/smart speaker instead of typing.

| Basis | Typed search | Voice search |
|---|---|---|
| Length | Short keywords ("pizza Pune") | **Long, conversational** ("where is the best pizza near me") |
| Form | Fragments | **Questions** (who, what, where, how) |
| Intent | Varied | Often **local** and **immediate** |
| Result | List of links | Often **one spoken answer** (featured snippet) |

**Why it matters:** hands-free use, **mobile** usage, and **regional-language voice** in India. **Challenge:** only one answer is spoken, so rank **#1 or lose**.`,
        keys: ['voice search', 'google assistant', 'conversational', 'long-tail', 'questions', 'local', 'featured snippet'],
        tip: 'Voice = Longer, Local, Question-style.' },
      { id: 'u5-voice-opt', kind: 'list', q: 'How can a business optimise its content for voice search?',
        a: `Voice SEO is **SEO tuned to spoken queries**.

1. Target **conversational long-tail keywords** and **question phrases** (how, what, where).
2. Write **FAQ/Q&A** sections giving a **short direct answer** (about 30 words) to win **featured snippets** (position zero).
3. Use **structured data (schema)** for FAQ, product, business.
4. **Local SEO:** complete **Google Business Profile**, NAP consistency, "near me" terms, reviews.
5. **Fast, mobile-friendly, HTTPS** site.
6. Use **natural, simple language** and, for India, **Hindi/regional** phrasing.`,
        keys: ['conversational', 'long-tail', 'featured snippets', 'faq', 'schema', 'google business profile', 'mobile-friendly'],
        tip: 'Answer the question in 30 words, then expand.',
        dg: [{ type: 'steps', items: [{ t: 'User speaks', sub: 'natural question' }, { t: 'Assistant searches', sub: 'intent, location' }, { t: 'Picks snippet', sub: 'best direct answer' }, { t: 'Reads aloud', sub: 'one result' }], perRow: 4, caption: 'Fig 5.6: How a voice query is answered' }], viz: 'serp' },
      { id: 'u5-visual', kind: 'concept', q: 'What is visual search? Explain Google Lens and Pinterest Lens, and how to optimise images for it.',
        a: `**Visual search** lets users **search with an image** (photo/camera) instead of words. **AI/computer vision** recognises objects, then returns similar items or information.

- **Google Lens:** point the camera to identify a product, plant, landmark, translate text, or find where to **buy**.
- **Pinterest Lens:** snap or upload a photo to find **similar pins** and shoppable products (home décor, fashion).

**Image SEO (optimisation)**
1. **High-quality, original images**, multiple angles.
2. Descriptive **file names** and **alt text**.
3. **Product schema**, price and availability, in Merchant Center/product feeds.
4. Fast **compressed** images, sitemap, relevant captions.

**Example:** a shopper photographs a sofa and Lens shows similar sofas from online retailers (e.g. furniture and fashion marketplaces).`,
        keys: ['visual search', 'google lens', 'pinterest lens', 'computer vision', 'alt text', 'file names', 'product schema'],
        tip: 'Alt text + file name + quality image + schema.',
        dg: [{ type: 'steps', items: [{ t: 'Snap photo', sub: 'Lens' }, { t: 'AI recognises', sub: 'objects, colour' }, { t: 'Matches products', sub: 'similar items' }, { t: 'Shop / learn', sub: 'click to buy' }], perRow: 4, caption: 'Fig 5.7: Visual search journey' }] },
      { id: 'u5-search-compare', kind: 'compare', q: 'Compare voice search and visual search.',
        a: `| Basis | Voice search | Visual search |
|---|---|---|
| Input | **Spoken** words | **Image / camera** |
| Tools | Google Assistant, Siri, Alexa | **Google Lens, Pinterest Lens** |
| Best for | Questions, local info, quick facts | **Products, fashion, décor**, identifying things |
| Optimise with | **Conversational long-tail**, featured snippets, **local SEO** | **Image SEO**, alt text, product schema |
| Output | Mostly **one spoken answer** | Visual matches and shoppable links |
| Challenge | Winning the single answer | Needs good images and feeds |`,
        keys: ['spoken', 'image', 'google lens', 'featured snippets', 'image seo', 'alt text', 'local seo'],
        tip: 'Voice = ears and words; Visual = eyes and pictures.' },
      { id: 'u5-search-pyq', kind: 'pyq', q: 'Explain voice search and visual search and how marketers should optimise for them.',
        a: `**Voice search:** users **speak** queries to **Google Assistant, Siri, Alexa**. Queries are **long, conversational and question-based**, often **local** ("near me").

**Optimising for voice**
1. **Conversational long-tail keywords** and question phrases.
2. **Featured-snippet** friendly FAQ answers (short and direct).
3. **Local SEO:** Google Business Profile, reviews, NAP.
4. **Schema markup** and a fast, **mobile-friendly** site.

**Visual search:** users **search by image** with **Google Lens** or **Pinterest Lens**; AI matches objects and shows products.

**Optimising for visual**
1. **High-quality, original images.**
2. Descriptive **file names and alt text.**
3. **Product schema** and feeds (price, stock).

**Benefits:** convenience, discovery, higher purchase intent. **Challenges:** only one voice answer; image quality needs.

**Conclusion:** both reduce typing and favour **clear structure and local relevance**.`,
        keys: ['voice search', 'conversational', 'featured snippet', 'local seo', 'visual search', 'google lens', 'alt text', 'schema'],
        tip: 'Voice: talk, snippet, local. Visual: image, alt text, schema.' },
    ] },

    { id: 'u5-chat', title: '5.4 Chatbots', cards: [
      { id: 'u5-chat-def', kind: 'compare', q: 'What is a chatbot? Distinguish between rule-based and AI-powered chatbots.',
        a: `A **chatbot** is software that **converses with users** by text or voice to answer questions, guide or complete tasks, **24x7**.

| Basis | Rule-based chatbot | AI-powered chatbot |
|---|---|---|
| Works by | **Predefined rules**/decision tree, buttons | **NLP and machine learning** |
| Understanding | Exact keywords/choices only | Understands **intent**, context, spelling variations |
| Flexibility | Rigid, scripted | Flexible, **learns** over time |
| Setup | Quick and cheap | Costlier, needs data/training |
| Best for | FAQs, order status | Complex support, recommendations, **generative AI** assistants |
| Weakness | Fails on unexpected input | Can give wrong answers, needs oversight |`,
        keys: ['chatbot', 'rule-based', 'decision tree', 'nlp', 'machine learning', 'intent', '24x7'],
        tip: 'Rule-based = script; AI = understands.' },
      { id: 'u5-chat-uses', kind: 'list', q: 'List and explain the uses of chatbots in digital marketing.',
        a: `1. **Customer support** 24x7: FAQs, order tracking, returns, cutting **cost per query**.
2. **Lead generation and qualification:** ask questions, capture contact details, pass hot leads to sales.
3. **Product recommendation and sales:** guide to the right item, **cart recovery** messages.
4. **Engagement and personalisation:** greeting by name, offers by past behaviour.
5. **Appointments/bookings** and payments links.
6. **Feedback and surveys**, collecting **first-party data**.
7. **Hand-off** to human agent for complex issues.

**Benefits:** instant reply, scale, lower cost, data. **Challenges:** poor handling of complex queries, **impersonal feel**, privacy of chat data.

**Example:** banks, airlines and food apps use bots for support and bookings.`,
        keys: ['24x7', 'customer support', 'lead generation', 'recommendation', 'cart recovery', 'first-party data', 'hand-off'],
        tip: 'S-L-R-E-B-F: Support, Leads, Recommend, Engage, Book, Feedback.', viz: 'funnel' },
      { id: 'u5-chat-wa', kind: 'concept', q: 'Explain WhatsApp Business bots and how a brand uses them.',
        a: `**WhatsApp Business** has two options: the free **Business app** (small firms: profile, **catalogue**, quick replies, away messages) and the **Business API/Platform** (larger firms with **chatbots** via providers).

**How a bot is used**
1. Customer messages (QR/click-to-WhatsApp ad) or **opts in**.
2. Bot greets, shows **menu/catalogue**, answers FAQs.
3. Sends **order, payment and delivery** updates using **approved templates**.
4. Escalates to a human, and later sends **opted-in** offers.

**Benefits:** huge Indian user base, **high open rates**, conversational commerce. **Rules:** user **opt-in**, approved templates, no spam, respect privacy and blocks.

**Example:** food, travel and retail brands confirm orders and tickets on WhatsApp.`,
        keys: ['whatsapp business', 'catalogue', 'api', 'opt-in', 'templates', 'click-to-whatsapp', 'order updates'],
        tip: 'Opt-in + template + human fallback.' },
      { id: 'u5-chat-num', kind: 'numerical', q: 'A brand gets 10,000 queries a month; a human costs ₹60 per query. A chatbot resolves 70% at ₹5 per query and humans handle the rest. Find the monthly saving.',
        a: `1. Cost before = 10,000 × ₹60 = **₹6,00,000**
2. Bot resolves = 10,000 × 70% = **7,000** queries → 7,000 × ₹5 = ₹35,000
3. Humans handle 3,000 × ₹60 = ₹1,80,000
4. **Cost with bot** = 35,000 + 1,80,000 = **₹2,15,000**
5. **Saving = 6,00,000 − 2,15,000 = ₹3,85,000** per month (about 64%)

Formula: **Saving = Cost before − (Bot-handled × bot cost + Human-handled × human cost)**.`,
        keys: ['cost before', '₹6,00,000', '7,000', '₹2,15,000', '₹3,85,000', 'saving', '70%'],
        tip: 'Saving = old cost − (bot part + human part).', drill: 'u5-chatbot' },
      { id: 'u5-chat-pyq', kind: 'pyq', q: 'Explain chatbots and their role in digital marketing.',
        a: `**Meaning:** A **chatbot** is a program that **simulates conversation** with customers on websites, apps and messaging platforms such as **WhatsApp**.

**Types:** **rule-based** (scripted, decision tree) and **AI-powered** (NLP and machine learning, understands intent, may use generative AI).

**Role in marketing**
1. **24x7 customer support** and FAQs.
2. **Lead generation** and qualification.
3. **Product recommendations**, cart recovery and sales.
4. **Personalised engagement** and feedback collection.
5. **Order and booking updates** (WhatsApp Business bots).

**Benefits:** instant response, scalability, **lower cost per query**, data capture. **Challenges:** limited with complex queries, impersonal, privacy of chat data, needs human **hand-off**.

**Example:** airline, bank and food-delivery bots handling support and bookings.

**Conclusion:** chatbots improve **customer experience** and efficiency when paired with humans.`,
        keys: ['chatbot', 'rule-based', 'ai-powered', 'nlp', '24x7', 'lead generation', 'whatsapp', 'hand-off'],
        tip: 'Meaning, types, roles, pros/cons, example.' },
    ] },

    { id: 'u5-affil', title: '5.5 Affiliate marketing', cards: [
      { id: 'u5-aff-def', kind: 'def', q: 'What is affiliate marketing? Name the parties involved and explain how it works.',
        a: `**Affiliate marketing** is **performance-based marketing** in which a merchant pays an **affiliate** a **commission** for each **sale, lead or click** generated through the affiliate's **unique tracking link**.

**Parties**
1. **Merchant/advertiser**: owns the product (e.g. Amazon, Flipkart, Nykaa).
2. **Affiliate/publisher**: blogger, YouTuber, coupon or review site promoting it.
3. **Affiliate network** (optional): platform that tracks and pays (e.g. CJ, Impact, Commission Junction).
4. **Customer**: clicks the link and buys.

**Benefits:** merchant **pays only for results** (low risk), wide reach. **Challenges:** commission cost, **fraud**, low control over affiliate content, **cookie** tracking limits.`,
        keys: ['performance-based', 'commission', 'merchant', 'affiliate', 'network', 'tracking link', 'customer'],
        tip: 'M-A-N-C: Merchant, Affiliate, Network, Customer.',
        dg: [{ type: 'hub', center: 'Affiliate marketing', items: ['Merchant', 'Affiliate', 'Network', 'Customer'], sub: ['pays commission', 'promotes link', 'tracks, pays', 'clicks, buys'], caption: 'Fig 5.9: Parties in affiliate marketing' }] },
      { id: 'u5-aff-models', kind: 'table', q: 'Explain the affiliate payment models CPS, CPL and CPC.',
        a: `| Model | Full form | Affiliate is paid when | Typical use |
|---|---|---|---|
| **CPS** (also PPS) | **Cost per sale** | A visitor **buys**; **% commission** of sale | E-commerce, fashion, books |
| **CPL** | **Cost per lead** | A visitor **fills a form/signs up/installs** | Insurance, education, finance, apps |
| **CPC** | **Cost per click** | A visitor **clicks** the link (**pay per click**) | Traffic-driven campaigns |

- **CPS** is the most common and safest for the merchant; **CPC** carries more risk (clicks may not convert).
- **Commission = Sales revenue × Commission rate**.`,
        keys: ['cost per sale', 'cost per lead', 'cost per click', 'commission', 'sign-up', 'pay per click'],
        tip: 'Sale > Lead > Click: deeper action pays more.', viz: 'metrics' },
      { id: 'u5-aff-process', kind: 'process', q: 'Explain the process of affiliate marketing step by step.',
        a: `1. **Merchant** sets up an **affiliate programme** (commission, cookie period, rules) directly or on a network.
2. **Affiliate joins**, is approved and receives a **unique affiliate link/ID**.
3. Affiliate **promotes** via blog, review, video, social posts, email, with **disclosure**.
4. **Customer clicks** the link; a **cookie** records the referral.
5. Customer **buys** (or becomes a lead) within the cookie window.
6. System **tracks** the conversion to that affiliate.
7. After the **return period**, the merchant/network **pays the commission**.`,
        keys: ['affiliate programme', 'unique link', 'promotes', 'cookie', 'tracks', 'commission', 'disclosure'],
        tip: 'Join, Link, Promote, Click, Buy, Track, Pay.',
        dg: [{ type: 'steps', items: [{ t: 'Programme', sub: 'merchant sets terms' }, { t: 'Affiliate joins', sub: 'gets link' }, { t: 'Promotes', sub: 'blog, video' }, { t: 'Click + cookie', sub: 'referral logged' }, { t: 'Purchase', sub: 'conversion' }, { t: 'Commission', sub: 'paid out' }], perRow: 3, caption: 'Fig 5.10: Affiliate marketing process' }] },
      { id: 'u5-aff-amazon', kind: 'example', q: 'Explain Amazon Associates as an example of affiliate marketing.',
        a: `**Amazon Associates** (Amazon's affiliate programme, also in India as Amazon Associates India) lets website owners, bloggers and YouTubers **earn commission** by linking to Amazon products.

- Affiliate signs up, gets an **Associate (tracking) ID** and builds links with **SiteStripe** or link tools.
- A visitor clicks the link and buys within the **cookie window** (short, around 24 hours for the standard tracking).
- Amazon pays a **commission** that is a **percentage of sales** and varies by **product category** (the rates are set by Amazon and change).
- Associates must give a clear **disclosure** ("As an Amazon Associate I earn from qualifying purchases").

**Example:** a tech blogger reviews headphones and earns commission on each purchase through the link.

**Lesson:** the model is **CPS**, low risk for the merchant.`,
        keys: ['amazon associates', 'tracking id', 'commission', 'category', 'cookie', 'disclosure', 'cps'],
        tip: 'Link, click, buy within cookie window, get paid.' },
      { id: 'u5-aff-num', kind: 'numerical', q: 'A blogger\'s affiliate link sends 4,000 clicks to a store; 3% buy a ₹2,000 product. Commission is 8% (CPS). Find revenue, commission and what the merchant keeps.',
        a: `1. Sales = 4,000 × 3% = **120**
2. Revenue = 120 × ₹2,000 = **₹2,40,000**
3. **Commission = revenue × rate** = 2,40,000 × 8% = **₹19,200**
4. Merchant keeps = 2,40,000 − 19,200 = **₹2,20,800** (before product and other costs)

Affiliate **earnings per click** = 19,200 ÷ 4,000 = **₹4.80**.`,
        keys: ['120', '₹2,40,000', 'commission', '8%', '₹19,200', '₹2,20,800', 'cps'],
        tip: 'Clicks × CVR = sales; sales × price × rate = commission.', drill: 'u5-affiliate', viz: 'metrics' },
      { id: 'u5-aff-pyq', kind: 'pyq', q: 'Explain affiliate marketing with its process.',
        a: `**Meaning:** **Affiliate marketing** is a **performance-based** model where a **merchant** rewards **affiliates** with a **commission** for each **sale/lead/click** they drive using a **unique link**.

**Parties:** merchant, affiliate, affiliate network, customer.

**Models:** **CPS** (cost per sale), **CPL** (cost per lead), **CPC** (cost per click).

**Process**
1. Merchant launches **affiliate programme**.
2. Affiliate **joins** and gets a **tracking link**.
3. Affiliate **promotes** (blog, video, social) with disclosure.
4. Customer **clicks**; **cookie** stores the referral.
5. Customer **buys**; sale is **tracked**.
6. **Commission** is paid after the return period.

**Benefits:** pay only for results, low risk, wide reach. **Challenges:** fraud, commission cost, brand control, cookie loss.

**Example:** **Amazon Associates**; a blogger earns commission on products sold through links.`,
        keys: ['performance-based', 'merchant', 'affiliate', 'cps', 'cpl', 'cpc', 'tracking link', 'commission'],
        tip: 'Meaning, parties, models, process, benefits, example.' },
    ] },

    { id: 'u5-infl', title: '5.6 Influencer marketing', cards: [
      { id: 'u5-inf-def', kind: 'def', q: 'What is influencer marketing? Explain its types by follower tiers (nano, micro, macro, mega).',
        a: `**Influencer marketing** is promoting a brand through **people with a credible, engaged following** (creators on Instagram, YouTube, X, etc.) who recommend or feature its products.

| Tier | Followers (approx.) | Strength | Weakness |
|---|---|---|---|
| **Nano** | 1K to 10K | Very high **engagement**, trust, cheap | Small reach |
| **Micro** | 10K to 100K | **Niche** audience, good value | Needs many creators |
| **Macro** | 100K to 1M | Wide reach, professional | Costlier, lower engagement |
| **Mega/celebrity** | 1M+ | **Mass awareness** | Very costly, less authentic |

**Rule of thumb:** as followers rise, **reach rises** but **engagement rate and trust fall**. Tier boundaries vary by source.`,
        keys: ['influencer marketing', 'nano', 'micro', 'macro', 'mega', 'engagement', 'reach'],
        tip: 'Bigger audience, lower engagement.',
        dg: [{ type: 'funnel', stages: [{ t: 'Mega 1M+', r: 'awareness' }, { t: 'Macro 100K-1M', r: 'reach' }, { t: 'Micro 10K-100K', r: 'niche trust' }, { t: 'Nano 1K-10K', r: 'highest engagement' }], caption: 'Fig 5.11: Influencer tiers (reach narrows, engagement rises)' }] },
      { id: 'u5-inf-process', kind: 'method', q: 'Explain the process of running an influencer marketing campaign.',
        a: `1. **Set goals** and KPIs (awareness, traffic, sales).
2. Define **target audience** and budget.
3. **Find influencers** using fit, **engagement rate**, audience quality, past content (tools, agencies, platforms).
4. **Reach out** and negotiate: deliverables, fee, timeline, usage rights, **contract**.
5. Share **creative brief**; let the creator keep an **authentic voice**.
6. Ensure **disclosure** (ASCI) and approval before posting.
7. **Launch and monitor** reach, engagement, clicks, sales (unique codes, UTM).
8. **Measure ROI** and review (cost per engagement) for the next campaign.`,
        keys: ['goals', 'target audience', 'engagement rate', 'contract', 'creative brief', 'disclosure', 'roi'],
        tip: 'Goal, Find, Brief, Disclose, Track, ROI.', viz: 'utm',
        dg: [{ type: 'steps', items: [{ t: 'Goals + budget' }, { t: 'Find creators', sub: 'fit, ER' }, { t: 'Contract + brief' }, { t: 'Disclose + post', sub: 'ASCI' }, { t: 'Track', sub: 'codes, UTM' }, { t: 'Measure ROI' }], perRow: 3, caption: 'Fig 5.12: Influencer campaign process' }] },
      { id: 'u5-inf-asci', kind: 'concept', q: 'What are the ASCI disclosure rules for influencers in India?',
        a: `**ASCI** (Advertising Standards Council of India) issued **guidelines for influencer advertising** (2021, updated) in line with consumer-protection rules. Influencers must make any **material connection** to a brand clear.

- **Disclose** paid, gifted, discounted or free-product posts and brand ties.
- Use clear labels: **#ad, #sponsored, #collaboration, #partnership** (not hidden among hashtags or "#sp", "#thanks").
- Place the label **upfront, prominently**, in the **same language**, and on video/live **visibly or audibly**.
- **No misleading claims**: influencer must have actually used the product; **health/finance** claims face stricter norms.
- **Brands and agencies** share responsibility. Violations lead to ASCI complaints, takedown and **CCPA** action under the Consumer Protection Act.`,
        keys: ['asci', 'material connection', '#ad', '#sponsored', 'upfront', 'misleading claims', 'ccpa'],
        tip: 'Clear, upfront, same language: #ad.' },
      { id: 'u5-inf-num', kind: 'numerical', q: 'Influencer A: 50,000 followers, 4% engagement rate, fee ₹10,000. Influencer B: 200,000 followers, 1.5% engagement, fee ₹30,000. Which gives lower cost per engagement?',
        a: `**Engagements = followers × engagement rate; CPE = fee ÷ engagements.**

- A: 50,000 × 4% = **2,000** engagements → CPE = 10,000 ÷ 2,000 = **₹5**
- B: 200,000 × 1.5% = **3,000** engagements → CPE = 30,000 ÷ 3,000 = **₹10**

**Influencer A (micro)** is better value: half the cost per engagement, even though B has more reach. Choose B only if **awareness/reach** is the aim.`,
        keys: ['engagements', 'followers × engagement rate', '2,000', '₹5', '3,000', '₹10', 'cost per engagement'],
        tip: 'CPE = fee ÷ (followers × ER).', drill: 'u5-influencer', viz: 'social' },
      { id: 'u5-inf-pyq', kind: 'pyq', q: 'Explain influencer marketing and its types.',
        a: `**Influencer marketing** uses **trusted social media personalities** to promote products to their followers; it works because audiences trust **peer recommendations** more than ads.

**Types (by follower size)**
| Type | Followers | Notes |
|---|---|---|
| **Nano** | 1K-10K | Highest engagement, cheap |
| **Micro** | 10K-100K | Niche, cost-effective |
| **Macro** | 100K-1M | Broad reach |
| **Mega** | 1M+ | Celebrity, mass awareness, costly |

**Process:** set goals, find influencers, brief and contract, disclose, track, measure **ROI/CPE**.

**Benefits:** authenticity, targeted reach, content creation, social proof. **Challenges:** fake followers, cost, brand-safety risk, measurement, **ASCI disclosure** compliance.

**Example:** beauty brands such as **Nykaa** and **Mamaearth** work with creators for reviews and tutorials.

**Conclusion:** choose the tier by **goal and budget**.`,
        keys: ['influencer marketing', 'nano', 'micro', 'macro', 'mega', 'engagement', 'asci disclosure', 'fake followers'],
        tip: 'Definition, types table, process, pros/cons, example.' },
    ] },

    { id: 'u5-ai', title: '5.7 AI-powered personalization', cards: [
      { id: 'u5-ai-def', kind: 'concept', q: 'What is AI-powered personalization? Explain how it works with examples.',
        a: `**AI-powered personalization** uses **machine learning** on customer data to deliver the **right content, product, offer, channel and time** to each individual.

**How it works**
1. **Collect data:** browsing, purchases, location, device (first-party).
2. **Analyse/segment** with ML to find patterns and predict preferences.
3. **Deliver** tailored output in real time.

**Examples**
- **Recommendation engines:** Amazon "customers also bought", Netflix and Spotify suggestions.
- **Dynamic email/website content**, personalised homepage, **smart pricing/offers**.
- **Send-time optimisation** and chatbots.

**Benefits:** higher **conversion**, loyalty, relevance. **Challenges:** **privacy**, data quality, bias, "creepy" over-targeting.`,
        keys: ['machine learning', 'customer data', 'recommendation engine', 'real time', 'conversion', 'privacy', 'dynamic content'],
        tip: 'Data, Learn, Deliver.',
        dg: [{ type: 'cycle', items: ['Collect data', 'ML learns', 'Personalise', 'Customer acts', 'Feedback data'], center: 'AI loop', caption: 'Fig 5.13: The personalisation loop' }] },
      { id: 'u5-ai-uses', kind: 'list', q: 'List the main applications of AI across digital marketing.',
        a: `1. **Personalised recommendations** and dynamic website/email content.
2. **Chatbots and virtual assistants** for service and sales.
3. **Predictive analytics:** churn, lead scoring, **customer lifetime value**.
4. **Programmatic advertising** and automated bidding (Google Performance Max, Meta Advantage+).
5. **Generative AI** for copy, images, video and **A/B variants**.
6. **Audience segmentation** and lookalike targeting.
7. **SEO and content** insights; **voice and visual search**.
8. **Sentiment analysis** and social listening.

Benefit: **speed, scale and accuracy**; humans supply **strategy, ethics and brand voice**.`,
        keys: ['recommendations', 'chatbots', 'predictive analytics', 'programmatic', 'generative ai', 'segmentation', 'sentiment analysis'],
        tip: 'P-C-P-P-G-S-S: Personalise, Chat, Predict, Programmatic, Generate, Segment, Sentiment.' },
      { id: 'u5-ai-num', kind: 'numerical', q: 'A store has 50,000 monthly visitors, a 2% conversion rate and ₹1,000 average order value. AI recommendations lift conversion by 20% (relative). Find the extra revenue.',
        a: `1. Orders before = 50,000 × 2% = **1,000**
2. New conversion = 2% × 1.20 = **2.4%**
3. Orders after = 50,000 × 2.4% = **1,200**
4. Extra orders = **200**
5. **Extra revenue = 200 × ₹1,000 = ₹2,00,000** per month

Note: a **20% relative lift** is only **0.4 percentage points** absolute.`,
        keys: ['1,000', '2.4%', '1,200', '200', '₹2,00,000', 'relative lift', 'conversion'],
        tip: 'Relative lift multiplies the rate; do not add it.', drill: 'u5-personal', viz: 'funnel' },
      { id: 'u5-ai-pyq', kind: 'pyq', q: 'How is AI transforming digital marketing?',
        a: `**AI** is shifting marketing from **mass, manual and reactive** to **personal, automated and predictive**.

1. **Personalisation:** recommendation engines and dynamic content tailor every touchpoint.
2. **Automation:** AI manages bidding, budgets and campaigns (programmatic ads, Performance Max, Advantage+).
3. **Predictive analytics:** forecast churn, demand, lead quality, **CLV**.
4. **Chatbots/assistants:** 24x7 conversational support and sales.
5. **Content creation:** generative AI drafts copy, images and video variants quickly.
6. **Search:** voice and visual search, AI summaries change SEO.
7. **Insights:** sentiment analysis, social listening, attribution.

**Benefits:** efficiency, higher ROI, better customer experience.
**Challenges:** **data privacy**, bias, **transparency**, cost, risk of generic content, need for human oversight.

**Example:** Netflix/Amazon recommendations; Nykaa and Zomato personalise offers.

**Conclusion:** AI amplifies marketers; it does not replace creativity and ethics.`,
        keys: ['personalisation', 'automation', 'predictive analytics', 'chatbots', 'generative ai', 'programmatic', 'data privacy', 'human oversight'],
        tip: 'Personalise, Automate, Predict, Chat, Generate.' },
    ] },

    { id: 'u5-social', title: '5.8 Short-form video and social commerce', cards: [
      { id: 'u5-short-def', kind: 'concept', q: 'What is short-form video content? Explain its importance, platforms and best practices.',
        a: `**Short-form video** is **vertical (9:16) video, usually under 60-90 seconds**, built for fast, mobile, sound-on viewing.

**Platforms:** **Instagram Reels**, **YouTube Shorts**, Facebook Reels, Snapchat Spotlight (TikTok is banned in India).

**Why it matters:** algorithm-driven **discovery** (reach beyond followers), high **engagement**, low production cost, mobile-first habit.

**Best practices**
1. **Hook in the first 3 seconds.**
2. Keep it **short**, one idea.
3. **Captions/subtitles**, trending audio, native vertical format.
4. Clear **call-to-action**; use hashtags.
5. **Post consistently**, test and track watch time/retention.

**Example:** brands like Zomato and Amul run witty topical Reels/Shorts.`,
        keys: ['9:16', 'reels', 'shorts', 'hook', 'first 3 seconds', 'captions', 'call-to-action'],
        tip: 'Hook in 3 seconds.',
        dg: [{ type: 'steps', items: [{ t: 'Hook', sub: '0-3 sec' }, { t: 'Value', sub: 'one idea' }, { t: 'Captions + audio' }, { t: 'CTA', sub: 'follow / shop' }], perRow: 4, caption: 'Fig 5.14: Anatomy of a short video' }] },
      { id: 'u5-reels-shorts', kind: 'compare', q: 'Compare Instagram Reels and YouTube Shorts for marketers.',
        a: `| Basis | Instagram Reels | YouTube Shorts |
|---|---|---|
| Owner | Meta | Google/YouTube |
| Length | Up to about 90 seconds (longer now allowed) | Up to 60 seconds (now up to 3 min in some cases) |
| Audience strength | **Lifestyle, fashion, beauty, Gen Z** | **Huge search/YouTube base**, entertainment, education |
| Discovery | Explore, Reels tab, follower feed | **Shorts feed**, funnels to long videos |
| Monetisation | Bonuses, brand deals, shopping tags | **YouTube Partner Programme** ad-revenue share |
| Best use | Brand building, **social commerce** | Reach plus **long-video funnel** |

Both give **algorithmic reach**; many brands **repurpose one video** on both. Limits may change, so state them as approximate.`,
        keys: ['instagram reels', 'youtube shorts', 'meta', 'algorithm', 'partner programme', 'vertical', 'repurpose'],
        tip: 'Reels = Instagram social; Shorts = YouTube search.' },
      { id: 'u5-scomm', kind: 'concept', q: 'What is social commerce? Explain its features, benefits and challenges with examples.',
        a: `**Social commerce** is **buying and selling directly inside social media platforms**, so discovery, chat and checkout happen in one place.

**Features:** **Instagram/Facebook Shops**, shoppable posts and Reels, **live shopping**, **WhatsApp catalogues**, in-app checkout, user reviews and **influencer** promotion. In India, **group-buying and reseller** apps (Meesho) are social-commerce examples.

| Basis | E-commerce | Social commerce |
|---|---|---|
| Shopper starts at | Store/search | **Feed/video/friend** |
| Driver | Intent | **Discovery, trust** |

**Benefits:** shorter **purchase journey**, social proof, higher engagement. **Challenges:** return/fulfilment issues, **fake products**, platform dependence, **privacy**.`,
        keys: ['social commerce', 'shoppable', 'live shopping', 'whatsapp catalogue', 'checkout', 'social proof', 'meesho'],
        tip: 'See it, like it, buy it, all in the feed.',
        dg: [{ type: 'steps', items: [{ t: 'Discover', sub: 'Reel / post' }, { t: 'Engage', sub: 'like, comment' }, { t: 'Tap product tag' }, { t: 'In-app checkout' }, { t: 'Share review' }], perRow: 5, caption: 'Fig 5.15: Social commerce journey' }], viz: 'social' },
      { id: 'u5-social-pyq', kind: 'pyq', q: 'Write short notes on short-form video marketing and social commerce.',
        a: `**Short-form video:** vertical videos of about **15-90 seconds** on **Instagram Reels** and **YouTube Shorts**. **Hook in 3 seconds**, captions, trending audio, clear CTA. Strength: algorithmic **discovery**, high engagement, low cost.

**Social commerce:** selling **inside social platforms** (Instagram/Facebook Shops, **live shopping**, shoppable posts, **WhatsApp catalogues**), with in-app checkout.

**Link between them:** Reels and Shorts create **discovery**, product tags and live streams convert it to **sales**, and **influencers** add trust.

**Benefits:** shorter buying journey, **social proof**, measurable. **Challenges:** returns and fulfilment, fake products, platform dependence.

**Example:** brands such as **Nykaa** and **Meesho**-style resellers use creators and social selling.`,
        keys: ['reels', 'shorts', 'hook', 'social commerce', 'live shopping', 'shoppable', 'whatsapp catalogue', 'social proof'],
        tip: 'Video finds them; commerce closes them.' },
    ] },

    { id: 'u5-data', title: '5.9 Data-driven strategies', cards: [
      { id: 'u5-data-def', kind: 'concept', q: 'What is data-driven marketing? Explain first-party data, analytics and predictive marketing.',
        a: `**Data-driven marketing** means **decisions about audience, message, channel and budget are based on data**, not guesswork.

- **First-party data:** collected **directly from your own customers with consent** (website, app, CRM, purchases, email). It is **accurate, owned and privacy-safe**.
- **Analytics:** measuring and learning. Types: **descriptive** (what happened), **diagnostic** (why), **predictive** (what will happen), **prescriptive** (what to do).
- **Predictive marketing:** uses ML to forecast **churn, next purchase, lead score, CLV**.

**Tools:** Google Analytics (GA4), CRM, CDP, dashboards, **A/B testing**.
**Challenges:** data silos, quality, skills, **privacy compliance**.`,
        keys: ['first-party data', 'consent', 'descriptive', 'predictive', 'prescriptive', 'ga4', 'a/b testing'],
        tip: 'What happened, why, what next, what to do.',
        dg: [{ type: 'steps', items: [{ t: 'Descriptive', sub: 'what happened' }, { t: 'Diagnostic', sub: 'why' }, { t: 'Predictive', sub: 'what will' }, { t: 'Prescriptive', sub: 'what to do' }], perRow: 4, caption: 'Fig 5.16: Four levels of analytics' }] },
      { id: 'u5-data-types', kind: 'compare', q: 'Distinguish between first-party, second-party and third-party data.',
        a: `| Type | Source | Example | Reliability / privacy |
|---|---|---|---|
| **First-party** | **Your own** customers and channels | Purchase history, app activity, newsletter sign-ups | **Highest**, consented |
| **Second-party** | **Another company's** first-party data shared by agreement | Airline shares data with a hotel partner | High, needs agreement |
| **Third-party** | **Data brokers/aggregators**, cookies | Purchased audience lists, ad-network segments | **Lower**, privacy-risky, declining |

Privacy laws and the **cookieless shift** make **first-party data** the most valuable asset.`,
        keys: ['first-party', 'second-party', 'third-party', 'data brokers', 'cookies', 'consent', 'purchase history'],
        tip: '1st = mine, 2nd = partner\'s, 3rd = bought.', viz: 'clv' },
    ] },

    { id: 'u5-privacy', title: '5.10 Privacy-focused advertising', cards: [
      { id: 'u5-priv-def', kind: 'concept', q: 'What is privacy-focused advertising? Explain the shift to a cookieless future.',
        a: `**Privacy-focused advertising** respects user **privacy, consent and control** over personal data while still delivering relevant ads.

**Why it is rising:** privacy laws (**GDPR, DPDP Act 2023**), browser changes (**Safari and Firefox block third-party cookies**; Chrome moved to user-choice controls), and **Apple's App Tracking Transparency**.

**The cookieless future:** relying less on **third-party cookies** and more on:
1. **First-party data** and logins.
2. **Contextual advertising** (ads matching page content).
3. **Consent management** platforms.
4. **Privacy-preserving** tools (Google Privacy Sandbox, clean rooms, aggregated measurement).

**Impact:** harder retargeting and attribution, so **trust and transparency** become a competitive edge.`,
        keys: ['consent', 'third-party cookies', 'first-party data', 'contextual advertising', 'gdpr', 'dpdp', 'privacy sandbox'],
        tip: 'Fewer cookies, more consent.',
        dg: [{ type: 'hub', center: 'Cookieless future', items: ['First-party data', 'Contextual ads', 'Consent mgmt', 'Privacy Sandbox', 'Clean rooms'], sub: ['own it', 'page match', 'opt-in', 'browser APIs', 'safe matching'], caption: 'Fig 5.17: Replacing third-party cookies' }] },
      { id: 'u5-priv-law', kind: 'compare', q: 'Explain India\'s DPDP Act 2023 and compare it with GDPR.',
        a: `The **Digital Personal Data Protection (DPDP) Act, 2023** governs processing of **digital personal data** in India.

**Key points:** **consent**-based processing after clear **notice**; **Data Principal** (user) rights to access, correct, erase, grieve and nominate; **Data Fiduciary** (company) duties of purpose limitation, security and breach reporting; **verifiable parental consent** for children's data (no tracking or targeted ads to children); **Data Protection Board** and **heavy penalties**.

| Basis | DPDP Act 2023 (India) | GDPR (EU, 2018) |
|---|---|---|
| Scope | Digital personal data in India | Any data of **EU residents** |
| Lawful basis | Mainly **consent** (plus limited legitimate uses) | **Six** lawful bases incl. consent, contract, legitimate interest |
| Users called | Data Principal | Data subject |
| Companies called | Data Fiduciary | Controller/processor |
| Penalties | Up to **₹250 crore** per instance (highest tier: failing to keep reasonable security safeguards) | Up to **€20M or 4%** of global turnover |
| Rights | Access, correction, erasure, grievance | Access, erasure, portability, objection |`,
        keys: ['dpdp act 2023', 'consent', 'data principal', 'data fiduciary', 'gdpr', 'parental consent', 'penalties'],
        tip: 'Principal gives consent; Fiduciary must protect.' },
      { id: 'u5-priv-practice', kind: 'list', q: 'How can marketers practise privacy-friendly advertising?',
        a: `1. **Ask for explicit consent**: clear cookie banners and opt-in forms (no pre-ticked boxes).
2. **Be transparent:** privacy policy, purpose of data use.
3. **Collect only needed data** (data minimisation).
4. Build **first-party data** via value exchange: loyalty, content, quizzes, newsletters.
5. Use **contextual targeting** over behavioural tracking.
6. Offer **easy opt-out**, access and deletion.
7. **Secure data**, vet vendors, honour **unsubscribe/DND**.
8. Avoid targeting **children** and sensitive categories.

**Benefit:** consumer **trust**, legal safety, better-quality data.`,
        keys: ['explicit consent', 'transparency', 'data minimisation', 'first-party data', 'contextual targeting', 'opt-out', 'trust'],
        tip: 'Consent, Clarity, Collect less, Control.' },
      { id: 'u5-priv-pyq', kind: 'pyq', q: 'Discuss privacy-focused advertising.',
        a: `**Meaning:** **Privacy-focused advertising** targets and measures ads in ways that **protect personal data**, with the user's **informed consent**.

**Drivers**
1. Laws: **GDPR** (EU) and India's **DPDP Act 2023**.
2. Browser/OS changes: third-party **cookie** limits, Apple **ATT**.
3. Growing consumer concern and demand for trust.

**Approaches:** **first-party data**, **contextual ads**, consent management, **Privacy Sandbox**/clean rooms, aggregated analytics.

**Benefits:** trust, compliance, higher-quality data. **Challenges:** weaker retargeting and **attribution**, smaller audiences, cost of compliance.

**Marketer's checklist:** explicit consent, minimal data, easy opt-out, secure storage.

**Conclusion:** the **cookieless future** rewards brands that earn data through **value and trust**.`,
        keys: ['informed consent', 'gdpr', 'dpdp act 2023', 'cookie', 'first-party data', 'contextual ads', 'attribution'],
        tip: 'Meaning, drivers, approaches, pros/cons, conclusion.' },
    ] },

    { id: 'u5-interact', title: '5.11 Interactive and customer-centric marketing', cards: [
      { id: 'u5-int-def', kind: 'concept', q: 'What is interactive marketing? Explain its tools such as quizzes, polls, contests and AR try-ons.',
        a: `**Interactive marketing** invites the customer to **participate** (two-way) instead of passively watching, so engagement and data both rise.

| Tool | What it does | Example |
|---|---|---|
| **Quizzes** | Fun, personalised results; capture leads | "Find your skin type" |
| **Polls/surveys** | Instant opinion, feedback | Instagram poll stickers |
| **Contests/giveaways** | UGC, reach | "Tag a friend" contests |
| **AR try-on** | Virtual trial reduces doubt | Lenskart glasses, Nykaa makeup try-on |
| **Calculators/configurators** | Personal value | EMI or SIP calculator |
| **Shoppable/live video** | Watch and buy | Live shopping streams |

**Benefits:** higher engagement and sharing, **first-party data**, fewer returns. **Challenges:** build cost, tech issues, must give value.`,
        keys: ['two-way', 'quizzes', 'polls', 'contests', 'ar try-on', 'engagement', 'first-party data'],
        tip: 'Do not tell, involve.',
        dg: [{ type: 'hub', center: 'Interactive marketing', items: ['Quizzes', 'Polls', 'Contests', 'AR try-on', 'Calculators', 'Live video'], sub: ['lead capture', 'feedback', 'UGC', 'less returns', 'personal', 'watch and buy'], caption: 'Fig 5.18: Interactive marketing tools' }] },
      { id: 'u5-omni', kind: 'compare', q: 'Explain customer-centric marketing and omnichannel marketing. How does omnichannel differ from multichannel?',
        a: `**Customer-centric marketing** puts the **customer's needs, experience and lifetime value** at the centre of every decision: listen (feedback, data), personalise, solve problems, and build **loyalty** (after-sales, rewards, support).

**Omnichannel marketing** gives a **seamless, consistent experience across all channels** (website, app, social, store, email, WhatsApp) with a **single view of the customer**.

| Basis | Multichannel | Omnichannel |
|---|---|---|
| Focus | **Brand/channels** | **Customer** journey |
| Channels | Run **separately** (silos) | **Integrated**, shared data |
| Experience | Inconsistent | **Seamless** |
| Example | Separate store and web offers | Order online, **pick up or return in store**, same loyalty points |

**Example:** Nykaa and Tata brands link app, website and stores.`,
        keys: ['customer-centric', 'omnichannel', 'multichannel', 'seamless', 'single view', 'loyalty', 'silos'],
        tip: 'Multi = many channels; Omni = one customer.' },
    ] },

    { id: 'u5-case', title: '5.12 Case study and overview', cards: [
      { id: 'u5-case-gen', kind: 'case', q: 'Case study: Digital transformation of a global brand through AI-driven and social media marketing.',
        a: `*Illustrative composite of a global consumer brand (e.g. sportswear/beauty); not real figures.*

**Objective:** move from **mass TV and print** to **personal, measurable, social-first** marketing; grow **direct-to-consumer** sales and loyalty.

**Strategy**
1. Build a **first-party data** platform (app, loyalty, e-commerce) with **consent**.
2. Use **AI** for recommendations, **predictive** churn/CLV and automated media buying.
3. Make **social** the discovery engine: short-form video, **influencers**, community, **social commerce**.
4. **Omnichannel** link of app, store and chat.

**Execution**
- AI **personalised** homepage, emails and offers; **chatbot** and **WhatsApp** for service.
- Reels/Shorts creators, UGC, **AR try-on**, live shopping.
- Dashboards and **A/B testing** guide spend.

**Results (illustrative):** higher conversion and repeat purchase, lower cost per acquisition, stronger engagement.

**Key takeaways:** data plus AI plus social, run with **privacy and consent**, create customer-centric growth.`,
        keys: ['first-party data', 'ai', 'personalisation', 'social commerce', 'influencers', 'omnichannel', 'consent'],
        tip: 'Data to AI to Social to Omni, with consent.',
        dg: [{ type: 'steps', items: [{ t: 'First-party data' }, { t: 'AI personalise' }, { t: 'Social + creators' }, { t: 'Omnichannel' }, { t: 'Measure, repeat' }], perRow: 5, caption: 'Fig 5.19: Transformation roadmap' }] },
      { id: 'u5-case-lessons', kind: 'list', q: 'What lessons does the global-brand digital transformation case teach? List the risks and success factors.',
        a: `**Success factors**
1. **Leadership buy-in** and clear goals/KPIs.
2. **Clean, unified first-party data** (single customer view).
3. **Test and learn** (A/B tests, small pilots).
4. **Local relevance:** regional language, local creators.
5. **Human plus AI:** brand voice and ethics stay human.
6. **Skills** and agile teams.

**Risks**
- **Privacy/consent** breaches (DPDP, GDPR) and loss of trust.
- **Algorithm bias** and generic AI content.
- **Platform dependence** (algorithm or policy changes).
- **Influencer/brand-safety** mishaps and non-disclosure.

**Conclusion:** transformation is **culture, data and customer focus**, not just tools.`,
        keys: ['leadership', 'first-party data', 'test and learn', 'local relevance', 'privacy', 'bias', 'platform dependence'],
        tip: 'Data, Test, Local, Human, Skills, Trust.' },
      { id: 'u5-trends-overview', kind: 'pyq', q: 'Explain emerging trends in digital marketing.',
        a: `**Emerging trends** are new technologies and behaviours reshaping how brands reach customers:

1. **OTT and connected TV advertising:** targeted video on streaming platforms.
2. **Mobile advertising:** app-install, in-app, location/geofencing, SMS and WhatsApp.
3. **Voice and visual search:** conversational SEO; Google Lens and Pinterest Lens.
4. **Chatbots:** 24x7 rule-based and AI service and sales.
5. **Affiliate marketing:** pay-for-performance commissions.
6. **Influencer marketing:** nano to mega creators with ASCI disclosure.
7. **AI-powered personalization:** recommendations, predictive analytics, generative AI.
8. **Short-form video and social commerce:** Reels, Shorts, shoppable content.
9. **Data-driven strategies:** first-party data, analytics, testing.
10. **Privacy-focused advertising:** consent, cookieless future, DPDP Act 2023, GDPR.
11. **Interactive and customer-centric marketing:** quizzes, AR try-ons, omnichannel.

**Common thread:** **personal, mobile, measurable, privacy-respecting** marketing that puts the **customer** first.`,
        keys: ['ott', 'mobile advertising', 'voice search', 'chatbots', 'affiliate', 'influencer', 'ai', 'privacy'],
        tip: 'OMV-CAI-ASD-PI: OTT, Mobile, Voice, Chat, Affiliate, Influencer, AI, Short video, Data, Privacy, Interactive.',
        dg: [{ type: 'hub', center: 'Emerging trends', items: ['OTT', 'Mobile ads', 'Voice + visual', 'Chatbots', 'Affiliate', 'Influencers', 'AI personalise', 'Short video', 'Data + privacy'], caption: 'Fig 5.20: Emerging trends map' }] },
      { id: 'u5-trends-compare', kind: 'compare', q: 'Compare traditional marketing with emerging digital-trend marketing.',
        a: `| Basis | Traditional marketing | Emerging digital marketing |
|---|---|---|
| Communication | **One-way**, mass | **Two-way**, personalised |
| Targeting | Broad (TV, print) | **Precise** (data, AI, location) |
| Measurement | Estimated | **Real-time**, trackable |
| Cost model | Fixed, high | **Performance** (CPC, CPS, CPCV), flexible |
| Customer role | Passive audience | **Participant and creator** (UGC, reviews) |
| Privacy | Few concerns | **Consent** and law (DPDP, GDPR) |
| Examples | Newspaper, cable TV | OTT ads, chatbots, influencers, social commerce |`,
        keys: ['one-way', 'two-way', 'personalised', 'real-time', 'performance', 'consent', 'ott'],
        tip: 'Mass and one-way versus personal and two-way.' },
    ] },
  ],
});
