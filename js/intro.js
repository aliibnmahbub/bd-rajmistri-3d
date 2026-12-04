/* =====================================================================
   js/intro.js  —  BD Rajmistri 3D : Story Intro (cinematic cutscene)
   ---------------------------------------------------------------------
   ব্যবহার:
     BDIntro.play({ lang:'bn', onInstallment(amount){...}, onDone(){...} });

   - সম্পূর্ণ self-contained: নিজের CSS ইনজেক্ট করে, আলাদা CSS ফাইল লাগে না।
   - ভয়েস: Web Speech API (বাংলা ভয়েস থাকলে বাংলায়)। ভয়েস না থাকলে
     procedural "babble" শব্দ + সাবটাইটেল দিয়ে চলে।
   - Esc / Space / Enter / স্কিপ বাটন: কাটসিন এড়িয়ে সরাসরি "আপনার যাত্রা" কার্ডে যায়।
   - Three.js বা অন্য মডিউলের উপর নির্ভরশীল নয়।
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- কনফিগ (গেমপ্লে ব্যালান্সের জন্য সহজে বদলানো যায়) ---------------- */
  const CONFIG = {
    ratePerSqft: 1200,          // টাকা / স্কয়ার ফিট (মালামাল + লেবারসহ)
    firstInstallment: 200000,   // প্রথম মাসের কিস্তি
    seenKey: 'bdr_intro_seen'
  };

  const SKIP = Symbol('skip');
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const money = n => '৳' + n.toLocaleString('en-IN');

  /* ---------------- স্ক্রিপ্ট (EN / BN) ---------------- */
  const NAMES = {
    player:  { bn: 'আপনি',          en: 'You' },
    client:  { bn: 'আজিজ সাহেব',    en: 'Mr. Aziz' },
    thought: { bn: 'মনে মনে',        en: 'Thinking' }
  };

  const L = {
    title:  { bn: 'একজন রাজমিস্ত্রির গল্প', en: 'The story of a mason' },
    place1: { bn: 'উত্তরা, ঢাকা — সকাল ১০টা', en: 'Uttara, Dhaka — 10 AM' },
    place2: { bn: 'পরের দিন — সকাল ৭টা', en: 'The next day — 7 AM' },
    place3: { bn: 'ইট-বালু-রডের ফ্যাক্টরি', en: 'The materials factory' },

    c1: { bn: 'হ্যালো, আসসালামু আলাইকুম। রাজমিস্ত্রি ভাই বলছেন?',
          en: 'Hello, peace be upon you. Is this the mason?' },
    p1: { bn: 'ওয়ালাইকুম আসসালাম। জি ভাই, বলছি। কে বলছেন?',
          en: 'And upon you peace. Yes, speaking. Who is this?' },
    c2: { bn: 'আমি আজিজ। রাস্তা দিয়ে যাচ্ছিলাম, আপনার দোকানের সাইনবোর্ডে নাম্বারটা পেলাম। আমি একটা বাড়ি বানাবো — তিনতলা, চারতলা, দরকার হলে ছয়তলা। পারবেন?',
          en: 'I am Aziz. I was passing by and found your number on the shop signboard. I want to build a house: three, four, or even six floors. Can you do it?' },
    p2: { bn: 'জি পারবো, ইনশাআল্লাহ। জায়গাটা কোথায়? কত কাঠার প্লট?',
          en: 'Yes, God willing. Where is the plot, and how big is it?' },
    c3: { bn: 'উত্তরায়, চার কাঠার প্লট। আচ্ছা, স্কয়ার ফিটে কত টাকা করে নেবেন?',
          en: 'In Uttara, a four-katha plot. So, what is your rate per square foot?' },
    p3: { bn: `ভাই, মালামাল আর লেবারসহ স্কয়ার ফিট প্রতি ${bn(CONFIG.ratePerSqft.toLocaleString('en-IN'))} টাকা। কাজ ধরে ধরে কিস্তিতে নেব।`,
          en: `Brother, ${CONFIG.ratePerSqft} taka per square foot, materials and labour included. I take payment in installments as work progresses.` },
    c4: { bn: 'আচ্ছা, ঠিক আছে। প্রথম মাসের কিস্তির দুই লাখ টাকা আজই পাঠিয়ে দিচ্ছি। কালকে থেকে কাজ শুরু করো।',
          en: 'Alright, agreed. I will send the first installment of two lakh taka today. Start work from tomorrow.' },
    p4: { bn: 'কোনো চিন্তা করবেন না ভাই। কালকেই শুরু করে দেব।',
          en: 'Do not worry, brother. I will start tomorrow.' },
    c5: { bn: 'আল্লাহ হাফেজ। বাড়িটা যেন মজবুত হয়।',
          en: 'Goodbye. Make the house strong.' },
    t1: { bn: 'তিনতলা থেকে ছয়তলা… এবার তো সত্যিকারের বড় কাজ!',
          en: 'Three floors, maybe six... this is a real job at last!' },

    t2: { bn: 'এটাই সেই প্লট। জায়গা তো পুরোই ফাঁকা! না আছে বালু, না ইট, না রড, না সিমেন্ট।',
          en: 'This is the plot. It is completely empty. No sand, no bricks, no rods, no cement.' },
    sms:{ bn: `আজিজ সাহেব থেকে ${money(CONFIG.firstInstallment)} প্রথম কিস্তি জমা হয়েছে`,
          en: `${money(CONFIG.firstInstallment)} first installment received from Mr. Aziz` },
    t3: { bn: 'টাকা এসে গেছে। এবার ফ্যাক্টরি থেকে সব মালামাল অর্ডার করে আনতে হবে।',
          en: 'The money is here. Now I must order everything from the factory.' },
    t4: { bn: 'ইট, বালু, সিমেন্ট, রড — সব ওখানেই আছে। অর্ডার দিলেই ট্রাকে করে সাইটে আসবে। তারপর শুরু হবে আসল কাজ।',
          en: 'Bricks, sand, cement, rods, it is all there. Once I order, trucks bring it to the site. Then the real work begins.' },

    goalsTitle: { bn: 'আপনার যাত্রা', en: 'Your journey' },
    goals: [
      { bn: 'ফ্যাক্টরিতে গিয়ে ইট, বালু, সিমেন্ট ও রড অর্ডার দিন', en: 'Go to the factory and order bricks, sand, cement and rods' },
      { bn: 'মালামাল সাইটে বুঝে নিন, রড বাঁধুন ও কাঠের ফর্মা বসান', en: 'Receive materials on site, tie the rebar and set the shuttering' },
      { bn: 'মসলা মিশিয়ে বালতিতে করে পিলারে ঢালাই দিন', en: 'Mix the mortar and pour concrete into the pillars' },
      { bn: 'দেয়াল, ছাদ ঢালাই শেষ করে আজিজ সাহেবের বাড়ি বুঝিয়ে দিন', en: 'Finish walls and roof slabs, then hand over Mr. Aziz\'s house' }
    ],
    start: { bn: 'কাজ শুরু করুন', en: 'Start work' },
    skip:  { bn: 'এড়িয়ে যান (Esc)', en: 'Skip (Esc)' },
    caller:{ bn: 'অচেনা নাম্বার', en: 'Unknown number' },
    ringing:{ bn: 'রিং হচ্ছে…', en: 'Ringing…' },
    talking:{ bn: 'কল চলছে', en: 'On call' }
  };

  const VOICE = {
    client:  { pitch: 0.75, rate: 0.95, base: 105 },
    player:  { pitch: 1.0,  rate: 1.0,  base: 135 },
    thought: { pitch: 0.9,  rate: 0.92, base: 120 }
  };

  /* ---------------- CSS (ইনজেক্ট করা হয়) ---------------- */
  const CSS = `
  .bdi{--brick:#a8442f;--tin:#3f7f80;--straw:#e8b94a;--coal:#1d1a17;--chalk:#f1ebdd;
    position:fixed;inset:0;z-index:99999;background:#000;color:var(--chalk);overflow:hidden;opacity:0;transition:opacity .7s;
    font-family:'Hind Siliguri','Noto Sans Bengali','Kalpurush','SolaimanLipi',system-ui,sans-serif;user-select:none}
  .bdi.on{opacity:1}
  .bdi .stage,.bdi .layer{position:absolute;inset:0}
  .bdi .layer{opacity:0;transition:opacity 1.2s}
  .bdi .layer.show{opacity:1}
  .bdi .scene-svg{width:100%;height:100%;display:block}
  .bdi .kb{animation:bdi-kb 24s ease-out forwards;transform-origin:62% 58%}
  @keyframes bdi-kb{from{transform:scale(1)}to{transform:scale(1.13)}}
  .bdi .bar{position:absolute;left:0;right:0;height:10vh;background:#000;z-index:5}
  .bdi .bar.top{top:0}.bdi .bar.bot{bottom:0}
  .bdi .vig{position:absolute;inset:0;z-index:4;pointer-events:none;
    background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.55) 100%)}
  .bdi .grain{position:absolute;inset:-50%;z-index:4;pointer-events:none;opacity:.08;mix-blend-mode:overlay;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
    animation:bdi-grain .6s steps(4) infinite}
  @keyframes bdi-grain{0%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(2%,-3%)}75%{transform:translate(-2%,-2%)}100%{transform:translate(0,0)}}

  .bdi .sub{position:absolute;left:50%;bottom:12.5vh;transform:translateX(-50%);z-index:6;width:min(900px,92vw);
    text-align:center;opacity:0;transition:opacity .35s}
  .bdi .sub.on{opacity:1}
  .bdi .who{display:inline-block;padding:2px 14px;border-radius:3px;font-weight:700;font-size:clamp(13px,1.6vw,17px);
    color:var(--coal);background:var(--straw);margin-bottom:8px}
  .bdi .who[data-who=player]{background:#8fd0cf}
  .bdi .who[data-who=thought]{background:#d9d2c2;font-style:italic}
  .bdi .txt{font-size:clamp(18px,2.7vw,31px);line-height:1.5;text-shadow:0 2px 8px #000,0 0 2px #000;
    background:linear-gradient(transparent,rgba(0,0,0,.35));padding:2px 10px}

  .bdi .place{position:absolute;left:6vw;top:14vh;z-index:6;font-size:clamp(15px,2vw,22px);letter-spacing:.02em;
    padding-left:14px;border-left:4px solid var(--straw);opacity:0;transform:translateX(-14px);transition:all .8s}
  .bdi .place.on{opacity:1;transform:none}

  .bdi .card{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;
    background:#000;opacity:0;pointer-events:none;transition:opacity .9s;text-align:center;gap:10px}
  .bdi .card.on{opacity:1}
  .bdi .card h1{margin:0;font-family:'Tiro Bangla','Noto Serif Bengali',Georgia,serif;font-weight:400;
    font-size:clamp(38px,8vw,96px);color:var(--straw);letter-spacing:.01em}
  .bdi .card h1 span{color:var(--chalk)}
  .bdi .card p{margin:0;font-size:clamp(16px,2.4vw,26px);opacity:.85}

  .bdi .call{position:absolute;right:5vw;top:14vh;z-index:6;display:flex;gap:12px;align-items:center;
    padding:10px 18px 10px 10px;border-radius:40px;background:rgba(29,26,23,.78);backdrop-filter:blur(8px);
    border:1px solid rgba(241,235,221,.18);opacity:0;transform:translateY(-10px);transition:all .4s}
  .bdi .call.on{opacity:1;transform:none}
  .bdi .call.ring{animation:bdi-buzz .5s infinite}
  @keyframes bdi-buzz{0%,100%{transform:translate(0)}20%{transform:translate(-3px,1px)}40%{transform:translate(3px,-1px)}60%{transform:translate(-2px,-1px)}80%{transform:translate(2px,1px)}}
  .bdi .av{width:44px;height:44px;border-radius:50%;background:var(--tin);display:grid;place-items:center;font-weight:700;font-size:20px;position:relative}
  .bdi .call.ring .av::after{content:'';position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--straw);animation:bdi-pulse 1s infinite}
  @keyframes bdi-pulse{from{transform:scale(.85);opacity:1}to{transform:scale(1.4);opacity:0}}
  .bdi .call b{display:block;font-size:16px}.bdi .call small{opacity:.75;font-size:13px}

  .bdi .toast{position:absolute;left:50%;top:14vh;transform:translate(-50%,-20px);z-index:6;max-width:90vw;
    padding:12px 20px;border-radius:10px;background:rgba(29,26,23,.88);border-left:5px solid #5bbf72;font-size:clamp(15px,2vw,20px);
    opacity:0;transition:all .5s}
  .bdi .toast.on{opacity:1;transform:translate(-50%,0)}

  .bdi .skip{position:absolute;right:3vw;bottom:2.2vh;z-index:9;border:1px solid rgba(241,235,221,.35);background:rgba(0,0,0,.4);
    color:var(--chalk);padding:6px 14px;border-radius:4px;cursor:pointer;font:inherit;font-size:14px}
  .bdi .skip:hover,.bdi .skip:focus-visible{background:var(--straw);color:var(--coal);outline:none}

  .bdi .goals{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(10,8,6,.78);
    backdrop-filter:blur(6px);opacity:0;transition:opacity .6s}
  .bdi .goals.on{opacity:1}
  .bdi .panel{width:min(640px,92vw);padding:28px 30px;border-radius:14px;background:rgba(29,26,23,.92);
    border:1px solid rgba(232,185,74,.45)}
  .bdi .panel h2{margin:0 0 16px;font-family:'Tiro Bangla','Noto Serif Bengali',Georgia,serif;font-weight:400;font-size:clamp(26px,4vw,38px);color:var(--straw)}
  .bdi .panel ol{margin:0 0 22px;padding:0;list-style:none;display:grid;gap:12px;counter-reset:g}
  .bdi .panel li{counter-increment:g;display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:start;font-size:clamp(15px,2vw,19px);line-height:1.45}
  .bdi .panel li::before{content:counter(g);width:30px;height:30px;border-radius:50%;background:var(--brick);display:grid;place-items:center;font-weight:700}
  .bdi .go{width:100%;padding:13px;border:0;border-radius:8px;background:var(--straw);color:var(--coal);font:inherit;font-weight:700;font-size:19px;cursor:pointer}
  .bdi .go:hover,.bdi .go:focus-visible{background:#f5cd6a;outline:3px solid rgba(232,185,74,.4)}

  /* SVG অ্যানিমেশন */
  .bdi .fan{animation:bdi-spin .9s linear infinite}
  @keyframes bdi-spin{to{transform:rotate(360deg)}}
  .bdi .rick{animation:bdi-drive 20s linear infinite}
  .bdi .truck{animation:bdi-drive 9s linear 1.2s infinite}
  @keyframes bdi-drive{from{transform:translateX(-420px)}to{transform:translateX(2000px)}}
  .bdi .glow{animation:bdi-glow 1.4s ease-in-out infinite}
  @keyframes bdi-glow{0%,100%{opacity:.55}50%{opacity:1}}
  .bdi .thumb{animation:bdi-tap .7s ease-in-out infinite}
  @keyframes bdi-tap{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}
  .bdi .steam{animation:bdi-steam 2.4s ease-out infinite}
  @keyframes bdi-steam{from{transform:translateY(0);opacity:.7}to{transform:translateY(-34px);opacity:0}}
  .bdi .drift{animation:bdi-drift 14s linear infinite}
  @keyframes bdi-drift{from{transform:translateX(-200px)}to{transform:translateX(1800px)}}
  .bdi .smoke{animation:bdi-steam 5s ease-out infinite}
  @media (prefers-reduced-motion:reduce){.bdi .kb,.bdi .grain,.bdi .rick,.bdi .truck,.bdi .drift{animation:none}}
  `;

  /* ---------------- SVG দৃশ্য ---------------- */
  const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
    <pattern id="bdi-tin" width="28" height="20" patternUnits="userSpaceOnUse"><rect width="28" height="20" fill="#3f7f80"/><path d="M0 0v20M14 0v20" stroke="#2f6667" stroke-width="3"/></pattern>
    <pattern id="bdi-brick" width="60" height="28" patternUnits="userSpaceOnUse"><rect width="60" height="28" fill="#a8442f"/><path d="M0 14h60M30 0v14M0 14v14" stroke="#7d3222" stroke-width="3"/></pattern>
    <linearGradient id="bdi-sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0b86a"/><stop offset="1" stop-color="#f8e3b6"/></linearGradient>
    <linearGradient id="bdi-sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc9d8"/><stop offset="1" stop-color="#f6e2b9"/></linearGradient>
  </defs></svg>`;

  function sceneShop() {
    return `<svg class="scene-svg kb" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <rect width="1600" height="900" fill="url(#bdi-sky1)"/>
      <g fill="#c58c58" opacity=".5"><rect x="40" y="420" width="140" height="300"/><rect x="190" y="470" width="110" height="250"/><rect x="1380" y="400" width="170" height="320"/><rect x="1300" y="480" width="90" height="240"/></g>
      <rect y="700" width="1600" height="200" fill="#5a554e"/>
      <path d="M0 800H1600" stroke="#d8cfb6" stroke-width="6" stroke-dasharray="70 50"/>
      <rect x="300" y="300" width="1000" height="420" fill="url(#bdi-brick)"/>
      <polygon points="250,305 1350,305 1270,200 330,200" fill="url(#bdi-tin)"/>
      <rect x="250" y="300" width="1100" height="14" fill="#2f6667"/>
      <rect x="420" y="372" width="760" height="348" fill="#33291f"/>
      <rect x="420" y="372" width="760" height="348" fill="#e8b94a" opacity=".12"/>
      <rect x="420" y="372" width="760" height="46" fill="#8a8a83"/>
      <path d="M420 386h760M420 400h760M420 414h760" stroke="#6d6d67" stroke-width="3"/>
      <rect x="500" y="228" width="600" height="62" fill="#e8b94a" stroke="#1d1a17" stroke-width="4"/>
      <text x="800" y="262" text-anchor="middle" font-size="30" font-weight="700" fill="#8f2a18" font-family="Hind Siliguri,Noto Sans Bengali,sans-serif">রাজমিস্ত্রি সার্ভিস — ঢালাই, গাঁথুনি, প্লাস্টার</text>
      <text x="800" y="284" text-anchor="middle" font-size="19" fill="#1d1a17" font-family="Hind Siliguri,Noto Sans Bengali,sans-serif">যোগাযোগ: 01700-000000</text>
      <!-- ভেতরের জিনিসপত্র -->
      <rect x="440" y="440" width="320" height="14" fill="#6b4a2f"/>
      <g fill="#555"><polygon points="470,430 520,430 500,404 480,404"/><rect x="492" y="404" width="8" height="-1"/></g>
      <polygon points="560,452 600,452 590,420 570,420" fill="#9aa3a8"/>
      <rect x="640" y="395" width="26" height="50" fill="#6b4a2f"/><rect x="624" y="388" width="58" height="22" fill="#444"/>
      <path d="M700 380v60" stroke="#222" stroke-width="3"/><polygon points="690,440 710,440 700,470" fill="#c9a227"/>
      <g><rect x="450" y="610" width="130" height="50" fill="#bdb7a9" stroke="#8a8579" stroke-width="3"/><rect x="460" y="565" width="130" height="50" fill="#cbc5b6" stroke="#8a8579" stroke-width="3"/><rect x="455" y="520" width="130" height="50" fill="#bdb7a9" stroke="#8a8579" stroke-width="3"/>
        <text x="520" y="645" text-anchor="middle" font-size="16" font-weight="700" fill="#555">CEMENT</text></g>
      <rect x="1000" y="600" width="150" height="14" fill="#6b4a2f"/><rect x="1015" y="614" width="10" height="106" fill="#6b4a2f"/><rect x="1125" y="614" width="10" height="106" fill="#6b4a2f"/>
      <rect x="1050" y="572" width="36" height="28" rx="4" fill="#f4efe4" stroke="#aaa" stroke-width="2"/>
      <g class="steam" fill="none" stroke="#fff" stroke-width="3" opacity=".7"><path d="M1062 566q-8-12 0-24"/><path d="M1074 566q8-12 0-24"/></g>
      <!-- ফ্যান -->
      <path d="M800 372v-40" stroke="#222" stroke-width="5"/>
      <g class="fan" style="transform-origin:800px 330px"><ellipse cx="800" cy="330" rx="110" ry="9" fill="#d9d2c2"/><ellipse cx="800" cy="330" rx="9" ry="110" fill="#d9d2c2" opacity=".9"/></g>
      <circle cx="800" cy="330" r="13" fill="#222"/>
      <!-- প্লাস্টিকের চেয়ার ও রাজমিস্ত্রি -->
      <rect x="738" y="505" width="124" height="100" rx="14" fill="#2b6cb0"/>
      <rect x="736" y="600" width="130" height="16" rx="6" fill="#2b6cb0"/>
      <path d="M750 616l-12 104M852 616l12 104M770 616l-4 104M832 616l4 104" stroke="#1f4f84" stroke-width="9" stroke-linecap="round"/>
      <rect x="760" y="610" width="86" height="64" rx="10" fill="#6b3f2a"/>
      <path d="M775 668l-8 52M830 668l8 52" stroke="#b98055" stroke-width="20" stroke-linecap="round"/>
      <path d="M760 720h-18M840 720h22" stroke="#222" stroke-width="12" stroke-linecap="round"/>
      <rect x="752" y="468" width="96" height="150" rx="22" fill="#4a7a9c"/>
      <path d="M752 500h96M752 530h96M752 560h96M780 468v150M820 468v150" stroke="#3a6382" stroke-width="3"/>
      <circle cx="800" cy="432" r="35" fill="#b98055"/>
      <path d="M765 428q35-48 70 0q-6-24-35-26q-30 2-35 26z" fill="#1d1a17"/>
      <circle cx="788" cy="434" r="3" fill="#1d1a17"/><circle cx="812" cy="434" r="3" fill="#1d1a17"/>
      <path d="M788 452q12 8 24 0" stroke="#5a3a28" stroke-width="3" fill="none"/>
      <path d="M770 490q-16 40 14 62" stroke="#4a7a9c" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M830 490q16 40 -14 62" stroke="#4a7a9c" stroke-width="22" stroke-linecap="round" fill="none"/>
      <rect x="784" y="540" width="32" height="50" rx="5" fill="#111"/>
      <rect x="788" y="546" width="24" height="38" rx="3" fill="#9fd8ff" class="glow"/>
      <circle class="thumb" cx="806" cy="568" r="7" fill="#b98055"/>
      <!-- রাস্তায় রিকশা -->
      <g class="rick"><circle cx="0" cy="745" r="34" fill="none" stroke="#222" stroke-width="6"/><circle cx="130" cy="745" r="34" fill="none" stroke="#222" stroke-width="6"/>
        <path d="M0 745L55 700H120L130 745" stroke="#c0392b" stroke-width="8" fill="none"/><path d="M40 690q40-60 100-20v30H40z" fill="#e8b94a" stroke="#8f2a18" stroke-width="4"/>
        <circle cx="86" cy="680" r="12" fill="#b98055"/></g>
    </svg>`;
  }

  function sceneSite() {
    return `<svg class="scene-svg kb" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <rect width="1600" height="900" fill="url(#bdi-sky2)"/>
      <circle cx="1260" cy="190" r="70" fill="#fff3c8" opacity=".9"/>
      <g fill="#8c9aa3" opacity=".55"><rect x="60" y="330" width="130" height="330"/><rect x="200" y="380" width="100" height="280"/><rect x="330" y="300" width="150" height="360"/><rect x="1180" y="340" width="140" height="320"/><rect x="1330" y="400" width="190" height="260"/></g>
      <g fill="#b6a58c" opacity=".7"><rect x="500" y="430" width="120" height="230"/><rect x="1010" y="410" width="140" height="250"/></g>
      <rect y="640" width="1600" height="260" fill="#9a8a68"/>
      <polygon points="260,690 1340,690 1480,860 120,860" fill="#8a7a58"/>
      <polygon points="260,690 1340,690 1480,860 120,860" fill="none" stroke="#d9d2c2" stroke-width="3" stroke-dasharray="14 10"/>
      <g stroke="#7a5a2f" stroke-width="7"><path d="M260 690v-60M1340 690v-60M120 860v-70M1480 860v-70"/></g>
      <g fill="#c0392b"><polygon points="260,630 300,640 260,652"/><polygon points="1340,630 1380,640 1340,652"/><polygon points="120,790 164,800 120,812"/><polygon points="1480,790 1524,800 1480,812"/></g>
      <rect x="640" y="520" width="320" height="130" fill="#f1ebdd" stroke="#1d1a17" stroke-width="5"/>
      <path d="M700 650v60M900 650v60" stroke="#6b4a2f" stroke-width="10"/>
      <text x="800" y="570" text-anchor="middle" font-size="26" font-weight="700" fill="#8f2a18" font-family="Hind Siliguri,Noto Sans Bengali,sans-serif">এখানে বহুতল বাড়ি</text>
      <text x="800" y="606" text-anchor="middle" font-size="26" font-weight="700" fill="#8f2a18" font-family="Hind Siliguri,Noto Sans Bengali,sans-serif">নির্মাণ করা হবে</text>
      <g fill="#6f8b3d"><path d="M360 800l6-30l6 30M820 830l6-34l6 34M1100 790l5-26l6 26M600 860l6-30l6 30"/></g>
      <g class="drift" fill="#1d1a17"><path d="M0 220q16-18 32 0q16-18 32 0" stroke="#1d1a17" stroke-width="4" fill="none"/></g>
      <g class="drift" style="animation-duration:19s;animation-delay:-6s" stroke="#1d1a17" stroke-width="4" fill="none"><path d="M0 280q12-14 24 0q12-14 24 0"/></g>
    </svg>`;
  }

  function sceneFactory() {
    return `<svg class="scene-svg kb" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <rect width="1600" height="900" fill="url(#bdi-sky2)"/>
      <rect y="660" width="1600" height="240" fill="#6b6459"/>
      <rect x="140" y="300" width="760" height="360" fill="#8d8a84"/>
      <polygon points="120,300 920,300 860,230 180,230" fill="url(#bdi-tin)"/>
      <rect x="1000" y="150" width="70" height="510" fill="#a8442f"/><rect x="990" y="140" width="90" height="22" fill="#7d3222"/>
      <g class="smoke" fill="#cfcfcf" opacity=".6"><circle cx="1035" cy="120" r="26"/><circle cx="1060" cy="90" r="32"/></g>
      <rect x="250" y="420" width="200" height="240" fill="#2a2420"/><path d="M250 450h200M250 480h200M250 510h200" stroke="#555" stroke-width="3"/>
      <text x="520" y="350" font-size="34" font-weight="700" fill="#e8b94a" font-family="Hind Siliguri,Noto Sans Bengali,sans-serif">বিডি ইট-বালু-রড ফ্যাক্টরি</text>
      <g><rect x="1120" y="500" width="130" height="160" fill="url(#bdi-brick)"/><rect x="1260" y="540" width="120" height="120" fill="url(#bdi-brick)"/><rect x="1390" y="580" width="110" height="80" fill="url(#bdi-brick)"/></g>
      <path d="M600 660q80-130 200 0z" fill="#d9c28a"/><path d="M820 660q70-100 170 0z" fill="#e4d09a"/>
      <g stroke="#555" stroke-width="6"><path d="M560 690h330M560 704h330M560 718h330M560 732h330"/></g>
      <g class="truck"><rect x="0" y="650" width="230" height="110" fill="#c0392b"/><rect x="230" y="680" width="90" height="80" fill="#e8b94a"/><rect x="250" y="690" width="50" height="34" fill="#9fd8ff"/>
        <rect x="10" y="610" width="210" height="42" fill="url(#bdi-brick)"/><circle cx="50" cy="765" r="30" fill="#222"/><circle cx="170" cy="765" r="30" fill="#222"/><circle cx="280" cy="765" r="30" fill="#222"/></g>
    </svg>`;
  }

  /* ---------------- অডিও (procedural) ---------------- */
  let ac = null, master = null, ambNodes = [], horn = 0;
  function audio() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination); } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, t0, dur, type, vol, dest) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, a.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(dest || master);
    o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  function ambient(kind) {
    stopAmbient();
    const a = audio(); if (!a) return;
    const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'factory' ? 700 : 420;
    const g = a.createGain(); g.gain.value = kind === 'site' ? 0.025 : 0.05;
    src.connect(lp); lp.connect(g); g.connect(master); src.start();
    ambNodes.push(src);
    if (kind === 'shop') { // সিলিং ফ্যানের গুনগুন
      const o = a.createOscillator(), og = a.createGain(); o.frequency.value = 62; og.gain.value = 0.012;
      o.connect(og); og.connect(master); o.start(); ambNodes.push(o);
    }
    if (kind !== 'site') { // মাঝে মাঝে গাড়ির হর্ন
      horn = setInterval(() => { tone(380, 0, 0.18, 'square', 0.025); tone(480, 0.2, 0.22, 'square', 0.025); }, 7000);
    }
  }
  function stopAmbient() {
    ambNodes.forEach(n => { try { n.stop(); } catch (e) {} }); ambNodes = [];
    clearInterval(horn);
  }
  function ringtone() { // ৪ সেকেন্ডের রিং
    for (let i = 0; i < 2; i++) { const b = i * 2;
      for (let k = 0; k < 4; k++) { tone(880, b + k * 0.22, 0.12, 'square', 0.05); tone(660, b + k * 0.22 + 0.11, 0.1, 'square', 0.04); } }
  }
  const sfx = {
    ding() { tone(988, 0, 0.18, 'sine', 0.12); tone(1319, 0.16, 0.4, 'sine', 0.12); },
    pick() { tone(520, 0, 0.08, 'sine', 0.1); tone(780, 0.08, 0.12, 'sine', 0.1); },
    truck() { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain();
      o.type = 'sawtooth'; o.frequency.value = 55; g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.06, a.currentTime + 1); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 6);
      o.connect(g); g.connect(master); o.start(); o.stop(a.currentTime + 6.2); },
    babble(ms, who) { const a = audio(); if (!a) return; const base = VOICE[who].base;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(master);
      for (let t = 0; t < ms / 1000; t += 0.13) tone(base * (0.8 + Math.random() * 0.55), t, 0.09, 'sawtooth', 0.035, lp); }
  };

  /* ---------------- ভয়েস ---------------- */
  function pickVoice(lang) {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find(v => v.lang.toLowerCase().startsWith(lang === 'bn' ? 'bn' : 'en')) || null;
  }

  /* ---------------- মূল প্লেয়ার ---------------- */
  let state = null;

  function play(opts) {
    opts = opts || {};
    if (state) return state.promise;
    const lang = opts.lang === 'en' ? 'en' : 'bn';
    const seen = (() => { try { return !!localStorage.getItem(CONFIG.seenKey); } catch (e) { return false; } })();

    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    const root = document.createElement('div'); root.className = 'bdi'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Story intro');
    root.innerHTML = DEFS + `
      <div class="stage"></div><div class="vig"></div><div class="grain"></div>
      <div class="bar top"></div><div class="bar bot"></div>
      <div class="place"></div>
      <div class="call"><div class="av"></div><div><b></b><small></small></div></div>
      <div class="toast"></div>
      <div class="sub"><span class="who"></span><div class="txt"></div></div>
      <div class="card"><h1></h1><p></p></div>
      <button class="skip" type="button">${L.skip[lang]}</button>
      <div class="goals"><div class="panel"><h2>${L.goalsTitle[lang]}</h2>
        <ol>${L.goals.map(g => `<li>${g[lang]}</li>`).join('')}</ol>
        <button class="go" type="button">${L.start[lang]}</button></div></div>`;
    document.body.appendChild(root);
    requestAnimationFrame(() => root.classList.add('on'));

    const $ = s => root.querySelector(s);
    const stage = $('.stage'), sub = $('.sub'), who = $('.who'), txt = $('.txt'),
          place = $('.place'), call = $('.call'), toast = $('.toast'), card = $('.card'),
          goals = $('.goals');

    let skipNow; const skipP = new Promise(r => { skipNow = r; });
    let skipped = false, paid = false;
    const sleep = ms => Promise.race([new Promise(r => setTimeout(r, ms)), skipP.then(() => { throw SKIP; })]);

    function doSkip() { if (skipped) return; skipped = true; try { speechSynthesis.cancel(); } catch (e) {} skipNow(); }
    const onKey = e => { if (['Escape', ' ', 'Enter'].includes(e.key) && !goals.classList.contains('on')) { e.preventDefault(); doSkip(); } };
    document.addEventListener('keydown', onKey);
    $('.skip').addEventListener('click', doSkip);

    function setScene(svg) {
      const prev = stage.querySelector('.layer.show');
      const layer = document.createElement('div'); layer.className = 'layer'; layer.innerHTML = svg; stage.appendChild(layer);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        layer.classList.add('show');
        if (prev) { prev.classList.remove('show'); setTimeout(() => prev.remove(), 1400); }
      }));
    }
    async function blackCard(h1, p, ms) {
      card.querySelector('h1').innerHTML = h1; card.querySelector('p').textContent = p || '';
      card.classList.add('on'); await sleep(ms);
    }
    async function placeTag(key, ms) { place.textContent = L[key][lang]; place.classList.add('on'); await sleep(ms); place.classList.remove('on'); }

    function speak(who, text) {
      return new Promise(res => {
        const est = Math.max(1800, text.length * (lang === 'bn' ? 80 : 58));
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        const v = pickVoice(lang);
        if (v) {
          const u = new SpeechSynthesisUtterance(text);
          u.voice = v; u.lang = v.lang; u.pitch = VOICE[who].pitch; u.rate = VOICE[who].rate;
          u.onend = fin;
          u.onerror = () => { sfx.babble(est, who); setTimeout(fin, est); };
          speechSynthesis.speak(u);
          setTimeout(fin, est * 2.4 + 1500); // কিছু ব্রাউজারে onend আসে না
        } else { sfx.babble(est, who); setTimeout(fin, est); }
      });
    }
    async function say(speaker, key) {
      const text = L[key][lang];
      who.textContent = NAMES[speaker][lang]; who.dataset.who = speaker; txt.textContent = text;
      sub.classList.add('on');
      await Promise.race([speak(speaker, text), skipP.then(() => { throw SKIP; })]);
      await sleep(380); sub.classList.remove('on'); await sleep(260);
    }
    function showCall(name, status, ring) {
      $('.av').textContent = name.trim().charAt(0); $('.call b').textContent = name; $('.call small').textContent = status;
      call.classList.add('on'); call.classList.toggle('ring', !!ring);
    }
    const hideCall = () => call.classList.remove('on', 'ring');
    async function showToast(text, ms) { toast.textContent = text; toast.classList.add('on'); await sleep(ms); toast.classList.remove('on'); }
    function pay() { if (paid) return; paid = true; try { opts.onInstallment && opts.onInstallment(CONFIG.firstInstallment); } catch (e) { console.error(e); } }

    /* ---- কাহিনির ধাপ ---- */
    async function story() {
      audio(); // ইউজার-ক্লিকের ভেতর থেকেই AudioContext চালু
      await blackCard('BD <span>Rajmistri</span> 3D', L.title[lang], 3200);

      // ১) দোকানে বসে ফোন টিপছেন
      setScene(sceneShop()); ambient('shop');
      await sleep(600); card.classList.remove('on');
      await placeTag('place1', 3200);
      await sleep(2200);

      // ২) ফোন আসে
      showCall(L.caller[lang], L.ringing[lang], true); ringtone();
      await sleep(4000);
      sfx.pick(); showCall(NAMES.client[lang], L.talking[lang], false);

      await say('client', 'c1'); await say('player', 'p1');
      await say('client', 'c2'); await say('player', 'p2');
      await say('client', 'c3'); await say('player', 'p3');
      await say('client', 'c4'); await say('player', 'p4');
      await say('client', 'c5');
      sfx.pick(); hideCall();
      await say('thought', 't1');

      // ৩) পরের দিন — ফাঁকা সাইট
      stopAmbient(); card.querySelector('h1').textContent = ''; card.querySelector('p').textContent = '';
      await blackCard('', L.place2[lang], 2600);
      setScene(sceneSite()); ambient('site');
      await sleep(700); card.classList.remove('on');
      await say('thought', 't2');
      sfx.ding(); pay();
      await showToast(L.sms[lang], 3000);
      await say('thought', 't3');

      // ৪) ফ্যাক্টরি
      setScene(sceneFactory()); ambient('factory'); sfx.truck();
      await placeTag('place3', 2600);
      await say('thought', 't4');
      await sleep(600);
    }

    /* ---- শেষ কার্ড: "আপনার যাত্রা" ---- */
    function finish() {
      return new Promise(resolve => {
        stopAmbient(); try { speechSynthesis.cancel(); } catch (e) {}
        pay(); hideCall(); sub.classList.remove('on'); toast.classList.remove('on'); place.classList.remove('on');
        card.classList.remove('on'); $('.skip').style.display = 'none';
        if (!stage.querySelector('.layer')) setScene(sceneSite());
        goals.classList.add('on');
        const btn = $('.go'); btn.focus();
        btn.addEventListener('click', () => {
          document.removeEventListener('keydown', onKey);
          try { localStorage.setItem(CONFIG.seenKey, '1'); } catch (e) {}
          root.classList.remove('on');
          setTimeout(() => { root.remove(); style.remove(); state = null; resolve(); }, 750);
        }, { once: true });
      });
    }

    state = {
      seen,
      promise: (async () => {
        try { await story(); } catch (e) { if (e !== SKIP) console.error('[BDIntro]', e); }
        await finish();
        try { opts.onDone && opts.onDone(); } catch (e) { console.error(e); }
      })()
    };
    return state.promise;
  }

  window.BDIntro = {
    play,
    config: CONFIG,
    get active() { return !!state; },
    hasSeen() { try { return !!localStorage.getItem(CONFIG.seenKey); } catch (e) { return false; } },
    reset() { try { localStorage.removeItem(CONFIG.seenKey); } catch (e) {} }
  };
})();