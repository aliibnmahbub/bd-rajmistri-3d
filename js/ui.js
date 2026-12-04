const I18N = {
  en: {
    subtitle: 'Explore a massive living city on your bicycle, meet the Owner inside his house for funds, order bulk trucks from distant factories, and build step-by-step!',
    savedNote: '💾 Saved progress found!', contBtn: 'Continue Work', resetBtn: 'New Game (Reset)',
    cashLbl: 'Cash', exitBtn: 'Exit',
    mixTitle: '🪣 Concrete & Mortar Mixing Pit', mixSub: 'Pour exact material ratios and mix with your Spade!',
    mixRecipe: '• <b>Concrete (Pillars/Roof):</b> 1 Cement + 1 Sand + 1 Khoaa + 1 Water<br>• <b>Brick Mortar (Walls):</b> 1 Cement + 2 Sand + 1 Water',
    takeConcrete: '🪣 Take Concrete', takeMortar: '🧱 Take Mortar', closeBtn: 'Close',
    mapTitle: '🗺️ Mega City & Factory Map', mapSub: 'Use roads to reach distant factories, schools, hospitals & Owner\'s house',
    closeMap: 'Close Map [M]', setTitle: '⚙️ Game Settings',
    langH: 'Language / ভাষা', langD: 'Story cutscenes always speak natural Bengali',
    camH: 'Camera View [C]', camD: 'Switch between 3rd-Person & 1st-Person',
    shdH: 'Shadows Quality', shdD: 'Turn off if FPS is low', saveClose: 'Save & Close',
    projTitle: '🏗️ BD Rajmistri Project', stageLbl: 'Stage:', progLbl: 'Progress:',
    pocketTitle: '🎒 Pocket Inventory', mmTitle: '🗺️ Map [M] — 🚲 [V] — ⚙️ [P]',
    bikeBadge: '🚲 Riding Bicycle ([Space] Bell)',
    tools: ['✋ Hand', '🔨 Hammer', '⛏️ Spade', '🪣 Bucket'],
    stageNames: ['1. Pillars', '2. Brick Walls', '3. Roof'],
    noOrders: 'No active truck orders (Visit factories!)'
  },
  bn: {
    subtitle: 'বিশাল জীবন্ত শহরে সাইকেল চালিয়ে মালিকের বাসা থেকে টাকা আনো, দূরের ফ্যাক্টরি থেকে ট্রাকে মাল অর্ডার দাও এবং আসল পদ্ধতিতে ঘর বানাও!',
    savedNote: '💾 আগের সেভ করা গেম পাওয়া গেছে!', contBtn: 'আগের কাজ থেকে শুরু', resetBtn: 'নতুন গেম (Reset)',
    cashLbl: 'হাতে টাকা', exitBtn: 'বের হও',
    mixTitle: '🪣 মসলা ও ঢালাই মিক্সিং পিট', mixSub: 'আসল অনুপাতে মাল ঢেলে কোদাল দিয়ে মেশাও!',
    mixRecipe: '• <b>ঢালাই (Concrete):</b> ১ সিমেন্ট + ১ বালু + ১ খোয়া + ১ পানি<br>• <b>গাঁথুনি মসলা (Mortar):</b> ১ সিমেন্ট + ২ বালু + ১ পানি',
    takeConcrete: '🪣 ঢালাই নাও', takeMortar: '🧱 মসলা নাও', closeBtn: 'বন্ধ করো',
    mapTitle: '🗺️ বিশাল শহর ও ফ্যাক্টরি ম্যাপ', mapSub: 'রাস্তা ধরে সাইকেল চালিয়ে ফ্যাক্টরি, স্কুল, হাসপাতাল ও মালিকের বাসায় যাও',
    closeMap: 'ম্যাপ বন্ধ করো [M]', setTitle: '⚙️ গেম সেটিংস',
    langH: 'ভাষা / Language', langD: 'মালিক ও ফ্যাক্টরির কাটসিন কথোপকথন সবসময় বাংলায় হবে',
    camH: 'ক্যামেরা ভিউ [C]', camD: '3rd-Person ও 1st-Person পরিবর্তন করো',
    shdH: 'শ্যাডো কোয়ালিটি (Shadows)', shdD: 'ল্যাগ করলে OFF করতে পারো', saveClose: 'সেভ ও বন্ধ করো',
    projTitle: '🏗️ বিডি রাজমিস্ত্রি প্রজেক্ট', stageLbl: 'ধাপ:', progLbl: 'অগ্রগতি:',
    pocketTitle: '🎒 হাতে আছে (Pocket)', mmTitle: '🗺️ ম্যাপ [M] — 🚲 [V] — ⚙️ [P]',
    bikeBadge: '🚲 সাইকেল চালাচ্ছো ([Space] বেল)',
    tools: ['✋ খালি হাত', '🔨 হাতুড়ি', '⛏️ কোদাল', '🪣 বালতি'],
    stageNames: ['১. পিলার নির্মাণ', '২. দেয়াল গাঁথা', '৩. ছাদ ঢালাই'],
    noOrders: 'কোনো ট্রাক অর্ডার নেই (ফ্যাক্টরিতে যাও)'
  }
};

/* ---------------------------------------------------------------
   UI পলিশ: মডাল ফেড/পপ অ্যানিমেশন, বাটন প্রেস ইফেক্ট, প্রোগ্রেস বার
   (CSS এখানেই ইনজেক্ট হয়, style.css বদলাতে হবে না)
   --------------------------------------------------------------- */
(function injectUiPolishCss() {
  const css = `
    .overlay { animation: uiFade .22s ease-out; }
    .overlay > .card { animation: uiPop .3s cubic-bezier(.2,.9,.3,1.15); }
    @keyframes uiFade { from { opacity: 0 } to { opacity: 1 } }
    @keyframes uiPop { from { opacity: 0; transform: translateY(14px) scale(.96) } to { opacity: 1; transform: none } }
    .buy-btn, .btn-primary, .btn-danger, .hud-btn, #hotbar .slot { transition: transform .12s ease, filter .15s ease, background-color .2s ease; }
    .buy-btn:hover:not(:disabled), .btn-primary:hover, .btn-danger:hover, .hud-btn:hover { filter: brightness(1.12); }
    .buy-btn:active:not(:disabled), .btn-primary:active, .btn-danger:active, .hud-btn:active { transform: scale(.95); }
    .buy-btn:disabled { opacity: .5; cursor: not-allowed; }
    #hotbar .slot.active { transform: translateY(-4px) scale(1.06); }
    #taka-display, #shop-taka { transition: color .35s ease; display: inline-block; }
    #taka-display.money-up, #shop-taka.money-up { color: #4ade80 !important; }
    #taka-display.money-down, #shop-taka.money-down { color: #f87171 !important; }
    #stage-bar { height: 6px; margin: 2px 0 8px; border-radius: 4px; background: rgba(255,255,255,.14); overflow: hidden; }
    #stage-bar > i { display: block; height: 100%; width: 0; border-radius: 4px; background: linear-gradient(90deg, #38bdf8, #4ade80); transition: width .7s cubic-bezier(.3,.8,.3,1); }
    @media (prefers-reduced-motion: reduce) { .overlay, .overlay > .card { animation: none; } #stage-bar > i { transition: none; } }
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();


/* ---------------------------------------------------------------
   বাংলা অনুবাদ: দোকান/মালিকের মেনু ও টোস্ট বার্তা
   (ভাষা "বাংলা" থাকলে স্বয়ংক্রিয়ভাবে বদলায়; অনুবাদ না থাকলে ইংরেজিই দেখায়)
   --------------------------------------------------------------- */
const BN_TEXT = {
  // --- মেনু: শিরোনাম ---
  "🏠 Owner's House (মালিকের বাসা)": '🏠 মালিকের বাসা',
  '🏭 Meghna Cement Factory': '🏭 মেঘনা সিমেন্ট ফ্যাক্টরি',
  '⚙️ BSRM Steel Rod Mill': '⚙️ বিএসআরএম রডের মিল',
  '🧱 Padma Brick Kiln': '🧱 পদ্মা ইটভাটা',
  '⏳ River Sand & Khoaa Ghat': '⏳ নদীর বালু ও খোয়া ঘাট',
  '🪵 Sawmill & Bamboo Depot': '🪵 করাতকল ও বাঁশের আড়ত',
  '🔩 Hardware, Workers & Machines': '🔩 হার্ডওয়্যার, কারিগর ও মেশিন',
  // --- মালিকের বাসা ---
  '💵 Installment 1: Starting Advance': '💵 ১ম কিস্তি: শুরুর অগ্রিম',
  'For Cement, Sand, Rods & Bricks': 'সিমেন্ট, বালু, রড ও ইট কেনার জন্য',
  '💵 Installment 2: Pillars Completed Bill': '💵 ২য় কিস্তি: পিলার শেষের বিল',
  'Unlocks after all 4 pillars are built': '৪টি পিলার তৈরি হলে খুলবে',
  '💵 Installment 3: Walls & Roof Bill': '💵 ৩য় কিস্তি: দেয়ালের বিল',
  'Unlocks after brick walls are built': 'ইটের দেয়াল গাঁথা শেষ হলে খুলবে',
  '💵 Installment 4: Final Completion Bonus': '💵 ৪র্থ কিস্তি: কাজ শেষের বোনাস',
  'Unlocks after Roof is stripped & done': 'ছাদের ফর্মা খুলে কাজ শেষ হলে খুলবে',
  '🛠️ Small Repair Side-Job': '🛠️ ছোটখাটো মেরামতের কাজ',
  'Earn extra money anytime (+৳ 150)': 'যেকোনো সময় বাড়তি আয় (+৳ ১৫০)',
  // --- ফ্যাক্টরি ---
  '🚛 50 Bags Cement (Truck Delivery)': '🚛 ৫০ বস্তা সিমেন্ট (ট্রাকে ডেলিভারি)',
  'Arrives at site in 2:00': 'সাইটে পৌঁছাবে ২:০০ মিনিটে',
  '🚛 40 Steel Rods (Truck Delivery)': '🚛 ৪০টি রড (ট্রাকে ডেলিভারি)',
  'Arrives at site in 1:30': 'সাইটে পৌঁছাবে ১:৩০ মিনিটে',
  '🚛 100 Red Bricks (Truck Delivery)': '🚛 ১০০টি লাল ইট (ট্রাকে ডেলিভারি)',
  '🚛 1 Truck Sand (50) + Khoaa (40)': '🚛 ১ ট্রাক বালু (৫০) + খোয়া (৪০)',
  '🚛 20 Wood Planks + 20 Bamboo (Truck)': '🚛 ২০টি কাঠের তক্তা + ২০টি বাঁশ (ট্রাক)',
  'Arrives at site in 1:15': 'সাইটে পৌঁছাবে ১:১৫ মিনিটে',
  '🪚 Hand-Saw 2 Planks Yourself': '🪚 নিজে হাতে ২টি তক্তা চেরাই করো',
  'Earn +2 Wood Planks & +৳ 20 wage': '+২টি কাঠের তক্তা ও +৳ ২০ মজুরি পাবে',
  // --- হার্ডওয়্যার ---
  '📌 15 Nails': '📌 ১৫টি পেরেক',
  'For hammering shuttering & ceiling planks': 'ফর্মা ও ছাদের তক্তায় ঠোকার জন্য',
  '➰ 10 Binding Wire': '➰ ১০টি বাইন্ডিং তার',
  'For tying pillar & roof rebar': 'পিলার ও ছাদের রড বাঁধার জন্য',
  '🚧 Concrete Mixer Machine': '🚧 কংক্রিট মিক্সার মেশিন',
  'Auto-mixes Mortar at your site!': 'সাইটে নিজে নিজে মসলা মেশাবে!',
  '👷 Hire Helper Rahim': '👷 হেলপার রহিমকে নিয়োগ দাও',
  'Helps tie pillar rebar automatically': 'পিলারের রড বাঁধতে নিজে থেকে সাহায্য করবে',
  '🧱 Hire Mason Karim': '🧱 মিস্ত্রি করিমকে নিয়োগ দাও',
  'Helps lay brick walls automatically': 'দেয়ালের ইট গাঁথতে নিজে থেকে সাহায্য করবে',
  // --- বাটন ---
  'Claim / Work': 'নাও / কাজ করো', 'Claimed': 'নেওয়া হয়েছে', 'Locked': 'বন্ধ', 'Owned': 'কেনা আছে', 'Hired': 'নিয়োগ হয়েছে',
  // --- অর্ডারের নাম ---
  '50 Cement Bags': '৫০ বস্তা সিমেন্ট', '40 Steel Rods': '৪০টি রড', '100 Red Bricks': '১০০টি লাল ইট',
  '50 Sand & 40 Khoaa': '৫০ বালু ও ৪০ খোয়া', '20 Wood & 20 Bamboo': '২০ কাঠ ও ২০ বাঁশ',
  // --- টোস্ট ---
  'Owner gave +৳ 4,500 Advance!': 'মালিক ৳ ৪,৫০০ অগ্রিম দিয়েছেন!',
  'Owner paid +৳ 4,000!': 'মালিক ৳ ৪,০০০ দিয়েছেন!',
  'Owner paid +৳ 4,500!': 'মালিক ৳ ৪,৫০০ দিয়েছেন!',
  'Congrats! Owner paid +৳ 6,000 Final Bonus!': 'অভিনন্দন! মালিক ৳ ৬,০০০ ফাইনাল বোনাস দিয়েছেন!',
  'Earned +৳ 150!': '+৳ ১৫০ আয় হয়েছে!',
  '+2 Wood & +৳ 20!': '+২টি কাঠ ও +৳ ২০!',
  '+15 Nails!': '+১৫টি পেরেক!', '+10 Wire!': '+১০টি তার!',
  'Concrete Mixer Installed!': 'কংক্রিট মিক্সার বসানো হয়েছে!',
  'Helper Rahim Joined!': 'হেলপার রহিম কাজে যোগ দিয়েছে!',
  'Mason Karim Joined!': 'মিস্ত্রি করিম কাজে যোগ দিয়েছে!',
  '⏩ +30s Skipped!': '⏩ ৩০ সেকেন্ড এগিয়ে গেল!',
  '⏳ Curing Done! Use Hammer [2] to Strip!': '⏳ কিউরিং শেষ! ফর্মা খুলতে হাতুড়ি [2] নাও!',
  '🎥 3rd-Person Camera': '🎥 থার্ড-পার্সন ক্যামেরা',
  '🎥 1st-Person Camera': '🎥 ফার্স্ট-পার্সন ক্যামেরা',
  '💡 Ride Bicycle [V] to Owner House for funds!': '💡 টাকার জন্য সাইকেল [V] চালিয়ে মালিকের বাসায় যাও!',
  '🚶 Dismounted Bicycle': '🚶 সাইকেল থেকে নেমেছো',
  '🚲 Riding Bicycle! Press [M] for Mega Map!': '🚲 সাইকেল চালাচ্ছো! বিশাল ম্যাপের জন্য [M] চাপো!',
  'Walk near the bicycle and press [V]!': 'সাইকেলের কাছে গিয়ে [V] চাপো!',
  'Dismount bicycle [V] first!': 'আগে সাইকেল থেকে নামো [V]!',
  '⚽ Left Football Field': '⚽ ফুটবল মাঠ থেকে বের হয়েছো',
  '📦 Truck Cargo Unloaded to Site!': '📦 ট্রাকের মাল সাইটে নামানো হয়েছে!',
  '🚛 Delivery Truck Arrived! Press [E] near Truck to Unload!': '🚛 ডেলিভারি ট্রাক এসেছে! মাল নামাতে ট্রাকের কাছে [E] চাপো!',
  'Out of Bricks!': 'ইট শেষ!', 'Out of Cement!': 'সিমেন্ট শেষ!', 'Out of Sand!': 'বালু শেষ!',
  'Out of Rods!': 'রড শেষ!', 'Out of Wood!': 'কাঠ শেষ!',
  'Select Bucket [4] first!': 'আগে বালতি [4] নাও!',
  '💧 Filled Bucket with Water!': '💧 বালতিতে পানি ভরেছো!',
  'No Cement!': 'সিমেন্ট নেই!', 'No Sand!': 'বালু নেই!', 'No Khoaa!': 'খোয়া নেই!',
  'Fetch Water!': 'আগে পানি আনো!', 'No Wood Planks!': 'কাঠের তক্তা নেই!', 'No Wood!': 'কাঠ নেই!',
  'No Bamboo!': 'বাঁশ নেই!', 'No Nails!': 'পেরেক নেই!',
  'Need 1 Rod & 2 Wire!': '১টি রড ও ২টি তার লাগবে!', 'Need Rod & Wire!': 'রড ও তার লাগবে!',
  'Need Hammer & Nails!': 'হাতুড়ি ও পেরেক লাগবে!',
  'Equip Hammer [2]!': 'হাতুড়ি [2] হাতে নাও!', 'Use Hammer [2]!': 'হাতুড়ি [2] ব্যবহার করো!',
  'Need Concrete in Bucket [4]!': 'বালতিতে ঢালাই নিতে হবে [4]!',
  'Need Bricks & Mortar in Bucket [4]!': 'ইট আর বালতিতে মসলা লাগবে [4]!',
  'No Concrete ready!': 'ঢালাই এখনো তৈরি হয়নি!', 'No Mortar ready!': 'মসলা এখনো তৈরি হয়নি!',
  '🔩 Rebar Tied!': '🔩 রড বাঁধা হয়েছে!',
  '📌 Shuttering Placed! Nail it with [2]': '📌 ফর্মা বসানো হয়েছে! হাতুড়ি [2] দিয়ে পেরেক ঠোকো',
  '⏳ Curing... [T] to fast-forward': '⏳ কিউরিং হচ্ছে... [T] চেপে সময় এগিয়ে নাও',
  '🏛️ Pillar Complete!': '🏛️ পিলার তৈরি শেষ!',
  '🔨 Nailed! Mix Concrete.': '🔨 পেরেক ঠোকা শেষ! এবার ঢালাই মেশাও।',
  '🧱 Walls Done! Place Bamboo Props.': '🧱 দেয়াল শেষ! এবার বাঁশের ঠেকা বসাও।',
  '🎋 Bamboo Props Placed!': '🎋 বাঁশের ঠেকা বসানো হয়েছে!',
  '🔩 Ceiling Nailed! Lay Rebar.': '🔩 ছাদের তক্তা ঠোকা শেষ! এবার রড বিছাও।',
  '🪣 Pour Roof Concrete [4].': '🪣 ছাদে ঢালাই দাও [4]।',
  '⏳ Roof Curing ([T] to fast-forward)': '⏳ ছাদ কিউরিং হচ্ছে ([T] চেপে এগিয়ে নাও)',
  '🎉 House & Roof Complete! Visit Owner House for Final Bonus!': '🎉 বাড়ি ও ছাদ শেষ! ফাইনাল বোনাস নিতে মালিকের বাসায় যাও!'
  ,
  '✅ Roof Cured! Strip Bamboo & Planks with Hammer [2]': '✅ ছাদ কিউরিং শেষ! হাতুড়ি [2] দিয়ে বাঁশ ও তক্তা খোলো',
  'Owner gave +৳ 4,500 Advance!': 'মালিক +৳ ৪,৫০০ অ্যাডভান্স দিয়েছেন!',
  'Owner paid +৳ 4,000!': 'মালিক +৳ ৪,০০০ পরিশোধ করেছেন!',
  'Owner paid +৳ 4,500!': 'মালিক +৳ ৪,৫০০ পরিশোধ করেছেন!',
  'Congrats! Owner paid +৳ 6,000 Final Bonus!': 'অভিনন্দন! মালিক +৳ ৬,০০০ ফাইনাল বোনাস দিয়েছেন!',
  'Earned +৳ 150!': '+৳ ১৫০ উপার্জন করেছো!',
  '+2 Wood & +৳ 20!': '+২ কাঠ ও +৳ ২০ পেয়েছো!',
  '+15 Nails!': '+১৫ পেরেক পেয়েছো!',
  '+10 Wire!': '+১০ তার পেয়েছো!',
  'Concrete Mixer Installed!': 'কংক্রিট মিক্সার মেশিন বসানো হয়েছে!'
};
const BN_PATTERNS = [
  [/^🚛 (.+) Truck Incoming!$/, (m) => `🚛 ${trBn(m[1])} ট্রাক আসছে!`],
  [/^🪣 Took (\d+) Concrete$/, (m) => `🪣 ${m[1]}টি ঢালাই নিয়েছো`],
  [/^🧱 Took (\d+) Mortar$/, (m) => `🧱 ${m[1]}টি মসলা নিয়েছো`],
  [/^⚽ GOAL!! \(\+৳ 50 Bonus \| Goals: (\d+)\)$/, (m) => `⚽ গোল!! (+৳ ৫০ বোনাস | গোল: ${m[1]})`],
  [/^✅ (.+) Cured! Strip with Hammer \[2\]$/, (m) => `✅ ${m[1]} কিউরিং শেষ! হাতুড়ি [2] দিয়ে ফর্মা খোলো`]
];

// --- স্ক্রিনের মাঝের প্রম্পট ([E] ...) ---
Object.assign(BN_TEXT, {
  '[E] Exit Pond & Wear Clothes (গোসল শেষ)': '[E] পুকুর থেকে উঠে জামা পরো (গোসল শেষ)',
  '[E / Click] Power Shoot Football! ⚽': '[E / ক্লিক] জোরে শট নাও! ⚽',
  '[E / V] Ride Bicycle': '[E / V] সাইকেলে ওঠো',
  '[E / Click] Unload Truck Cargo': '[E / ক্লিক] ট্রাকের মাল নামাও',
  '[E] Enter Owner Gate (Cutscene)': '[E] মালিকের বাসায় ঢোকো',
  '[E] Enter Cement Factory Gate': '[E] সিমেন্ট ফ্যাক্টরিতে ঢোকো',
  '[E] Enter Steel Mill Gate': '[E] রডের মিলে ঢোকো',
  '[E] Enter Brick Kiln Gate': '[E] ইটভাটায় ঢোকো',
  '[E] Enter Sand Ghat Gate': '[E] বালু ঘাটে ঢোকো',
  '[E] Enter Sawmill Gate': '[E] করাতকলে ঢোকো',
  '[E] Hardware & Workers': '[E] হার্ডওয়্যার ও কারিগর',
  '[E] Take off Shirt & Bathe in Pond (পুকুরে গোসল)': '[E] জামা খুলে পুকুরে গোসল করো',
  '[E] Play / Exit Football Match': '[E] ফুটবল খেলো / খেলা শেষ করো',
  '[E] Strip Shuttering with Hammer [2]': '[E] হাতুড়ি [2] দিয়ে ফর্মা খোলো',
  '[E] Lay Brick with Mortar': '[E] মসলা দিয়ে ইট গাঁথো',
  '[E] Place Bamboo Prop': '[E] বাঁশের ঠেকা বসাও',
  '[E] Place Ceiling Plank': '[E] ছাদের তক্তা বসাও',
  '[E] Nail Ceiling Plank': '[E] ছাদের তক্তায় পেরেক ঠোকো',
  '[E] Strip Bamboo & Planks': '[E] বাঁশ ও তক্তা খোলো',
  '[E] Place Roof Rebar Grid': '[E] ছাদের রডের জাল বিছাও',
  '[E] Pour Roof Concrete [4]': '[E] ছাদে ঢালাই দাও [4]'
});
BN_PATTERNS.push(
  [/^\[E\] (.+): Tie Rebar \(1 Rod, 2 Wire\)$/, (m) => `[E] ${m[1]}: রড বাঁধো (১টি রড, ২টি তার)`],
  [/^\[E\] (.+): Place Shuttering \((\d+)\/4\)$/, (m) => `[E] ${m[1]}: ফর্মা বসাও (${m[2]}/৪)`],
  [/^\[E\] (.+): Pour Concrete \[4\] \((\d+)\/3\)$/, (m) => `[E] ${m[1]}: ঢালাই দাও [4] (${m[2]}/৩)`],
  [/^⏳ Curing \((\d+)%\) — \[T\] Fast$/, (m) => `⏳ কিউরিং হচ্ছে (${m[1]}%) — [T] এগিয়ে নাও`],
  [/^\[E \/ Click\] Hammer Nail \[2\] \((\d+)\/3\)$/, (m) => `[E / ক্লিক] হাতুড়ি [2] দিয়ে পেরেক ঠোকো (${m[1]}/৩)`]
);

function trBn(s) {
  if (typeof state === 'undefined' || state.lang !== 'bn' || typeof s !== 'string') return s;
  if (BN_TEXT[s]) return BN_TEXT[s];
  for (const [re, fn] of BN_PATTERNS) { const m = s.match(re); if (m) return fn(m); }
  return s;
}

const hud = document.getElementById('hud');
const promptEl = document.getElementById('prompt');
const toastEl = document.getElementById('toast');
const shopModal = document.getElementById('shop-modal');
const mixerModal = document.getElementById('mixer-modal');
const mapModal = document.getElementById('map-modal');
const settingsModal = document.getElementById('settings-modal');
const cutsceneUI = document.getElementById('cutscene-ui');
const csSpeaker = document.getElementById('cutscene-speaker');
const csText = document.getElementById('cutscene-text');
const mmCtx = document.getElementById('minimap') ? document.getElementById('minimap').getContext('2d') : null;
const fmCtx = document.getElementById('fullmap') ? document.getElementById('fullmap').getContext('2d') : null;
let toastTimeout = null;

function showToast(msg, color = 'rgba(22, 163, 74, 0.95)') {
  if (!toastEl) return;
  toastEl.textContent = trBn(msg);
  toastEl.style.background = color;
  // পরপর টোস্ট এলে অ্যানিমেশন নতুন করে চালু হয়
  toastEl.classList.remove('show');
  void toastEl.offsetWidth;
  toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/* --- টাকার সংখ্যা: কমা দিয়ে সুন্দর করে দেখানো + ধীরে ধীরে বাড়া/কমা --- */
function fmtMoney(v) {
  const txt = '৳ ' + Math.round(v).toLocaleString('en-IN');
  return (typeof state !== 'undefined' && state.lang === 'bn')
    ? txt.replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d])
    : txt;
}

let moneyShown = null, moneyTarget = null, moneyRAF = 0, moneyFlashTimer = 0;
function setMoneyText(v) {
  const a = document.getElementById('taka-display'), b = document.getElementById('shop-taka');
  const t = fmtMoney(v);
  if (a) a.textContent = t;
  if (b) b.textContent = t;
}
function animateMoney(to) {
  if (moneyShown === null) { moneyShown = to; moneyTarget = to; setMoneyText(to); return; }
  if (to === moneyTarget) { setMoneyText(moneyShown); return; }
  const from = moneyShown;
  moneyTarget = to;
  const els = [document.getElementById('taka-display'), document.getElementById('shop-taka')].filter(Boolean);
  els.forEach(el => { el.classList.remove('money-up', 'money-down'); el.classList.add(to > from ? 'money-up' : 'money-down'); });
  clearTimeout(moneyFlashTimer);
  moneyFlashTimer = setTimeout(() => els.forEach(el => el.classList.remove('money-up', 'money-down')), 900);
  cancelAnimationFrame(moneyRAF);
  const t0 = performance.now(), dur = 450;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - k, 3); // ease-out
    moneyShown = from + (moneyTarget - from) * e;
    setMoneyText(moneyShown);
    if (k < 1) moneyRAF = requestAnimationFrame(step);
    else { moneyShown = moneyTarget; setMoneyText(moneyShown); }
  };
  moneyRAF = requestAnimationFrame(step);
}

/* --- মোট কাজের অগ্রগতি (পিলার ৪০% + দেয়াল ৩০% + ছাদ ৩০%) --- */
const ROOF_ORDER = ['bamboo', 'planks', 'rebar', 'pour', 'curing', 'strip', 'done'];
function overallProgress() {
  const doneP = pillars.filter(p => p.stage === 'done').length;
  const doneW = wallBricks.filter(w => w.built).length;
  const ri = Math.max(0, ROOF_ORDER.indexOf(roofData.stage));
  const wallPct = wallBricks.length ? doneW / wallBricks.length : 0;
  return Math.min(100, (doneP / 4) * 40 + wallPct * 30 + (ri / 6) * 30);
}
function updateStageBar() {
  let bar = document.getElementById('stage-bar');
  if (!bar) {
    const sub = document.getElementById('stage-subtext');
    const row = sub && sub.parentNode;
    if (!row || !row.parentNode) return;
    bar = document.createElement('div');
    bar.id = 'stage-bar';
    bar.innerHTML = '<i></i>';
    row.parentNode.insertBefore(bar, row.nextSibling);
  }
  bar.firstChild.style.width = overallProgress().toFixed(1) + '%';
}

function closeModals() {
  state.modalOpen = false;
  state.mapOpen = false;
  state.settingsOpen = false;
  shopModal.style.display = 'none';
  mixerModal.style.display = 'none';
  mapModal.style.display = 'none';
  settingsModal.style.display = 'none';
}

function fastForward() {
  let changed = false;
  pillars.forEach(p => { if (p.stage === 'curing') { p.curing = 100; p.stage = 'strip'; changed = true; } });
  if (roofData.stage === 'curing') { roofData.curing = 100; roofData.stage = 'strip'; changed = true; }
  state.activeOrders.forEach(o => { o.timeLeft = Math.max(0, o.timeLeft - 30); });
  if (changed) { refreshAllVisuals(); showToast('⏳ Curing Done! Use Hammer [2] to Strip!'); }
  else showToast('⏩ +30s Skipped!');
  saveGame();
  updateHUD();
}

function applyLanguage() {
  const t = I18N[state.lang];
  document.getElementById('ui-subtitle').textContent = t.subtitle;
  document.getElementById('continue-note').textContent = t.savedNote;
  document.getElementById('reset-btn').textContent = t.resetBtn;
  document.getElementById('ui-cash-lbl').textContent = t.cashLbl;
  document.getElementById('close-shop').textContent = t.exitBtn;
  document.getElementById('ui-mix-title').textContent = t.mixTitle;
  document.getElementById('ui-mix-sub').textContent = t.mixSub;
  document.getElementById('ui-mix-recipe').innerHTML = t.mixRecipe;
  document.getElementById('btn-take-concrete').textContent = t.takeConcrete;
  document.getElementById('btn-take-mortar').textContent = t.takeMortar;
  document.getElementById('close-mixer').textContent = t.closeBtn;
  document.getElementById('ui-map-title').textContent = t.mapTitle;
  document.getElementById('ui-map-sub').textContent = t.mapSub;
  document.getElementById('close-map').textContent = t.closeMap;
  document.getElementById('ui-set-title').textContent = t.setTitle;
  document.getElementById('ui-lang-h').textContent = t.langH;
  document.getElementById('ui-lang-d').textContent = t.langD;
  document.getElementById('ui-cam-h').textContent = t.camH;
  document.getElementById('ui-cam-d').textContent = t.camD;
  document.getElementById('ui-shd-h').textContent = t.shdH;
  document.getElementById('ui-shd-d').textContent = t.shdD;
  document.getElementById('close-settings').textContent = t.saveClose;
  document.getElementById('project-title').textContent = t.projTitle;
  document.getElementById('lbl-stage').textContent = t.stageLbl;
  document.getElementById('lbl-prog').textContent = t.progLbl;
  document.getElementById('lbl-cash').textContent = `${t.cashLbl}:`;
  document.getElementById('ui-pocket-title').textContent = t.pocketTitle;
  document.getElementById('ui-mm-title').textContent = t.mmTitle;
  document.getElementById('bike-badge').textContent = t.bikeBadge;
  for (let i = 0; i < 4; i++) {
    const el = document.querySelector(`.t-lbl-${i}`);
    if (el) el.textContent = t.tools[i];
  }
  updateHUD();
}

function updateHUD() {
  const t = I18N[state.lang];
  animateMoney(state.taka);

  if (state.playingFootball) {
    document.getElementById('stage-text').textContent = '⚽ Football Match!';
    document.getElementById('stage-subtext').textContent = `Goals: ${state.footballGoals}`;
  } else if (state.bathing) {
    document.getElementById('stage-text').textContent = '🏊 Pond Bathing';
    document.getElementById('stage-subtext').textContent = '[E] to Exit Pond';
  } else {
    const doneP = pillars.filter(p => p.stage === 'done').length;
    const doneW = wallBricks.filter(w => w.built).length;
    if (doneP < 4) {
      document.getElementById('stage-text').textContent = t.stageNames[0];
      document.getElementById('stage-subtext').textContent = `${doneP} / 4`;
    } else if (doneW < wallBricks.length) {
      document.getElementById('stage-text').textContent = t.stageNames[1];
      document.getElementById('stage-subtext').textContent = `${doneW} / ${wallBricks.length}`;
    } else {
      document.getElementById('stage-text').textContent = `${t.stageNames[2]} (${roofData.stage})`;
      document.getElementById('stage-subtext').textContent = roofData.stage === 'done' ? 'Done!' : 'In Progress';
    }
  }
  updateStageBar();

  const ordEl = document.getElementById('orders-list');
  if (state.truckState === 'parked') {
    ordEl.textContent = state.lang === 'bn' ? '🚛 ট্রাক সাইটে দাঁড়িয়ে আছে! [E] চেপে আনলোড করো!' : '🚛 Truck parked at Site! Press [E] to Unload!';
  } else if (state.activeOrders.length === 0) {
    ordEl.textContent = t.noOrders;
  } else {
    ordEl.innerHTML = state.activeOrders.map(o => `<div>🚛 ${trBn(o.label)}: <b>${o.timeLeft <= 0 ? (state.lang === 'bn' ? 'আসছে...' : 'Arriving...') : formatTime(o.timeLeft)}</b></div>`).join('');
  }

  const bn = state.lang === 'bn';
  document.getElementById('inv-list').innerHTML = bn
    ? `<div>🪵 কাঠ: <b>${state.inv.wood}</b></div><div>📌 পেরেক: <b>${state.inv.nails}</b></div>
       <div>🔩 রড: <b>${state.inv.rod}</b></div><div>➰ তার: <b>${state.inv.wire}</b></div>
       <div>🎋 বাঁশ: <b>${state.inv.bamboo}</b></div><div>🧱 ইট: <b>${state.inv.bricks}</b></div>
       <div>🛍️ সিমেন্ট: <b>${state.inv.cement}</b></div><div>⏳ বালু/খোয়া: <b>${state.inv.sand}/${state.inv.khoaa}</b></div>`
    : `<div>🪵 Wood: <b>${state.inv.wood}</b></div><div>📌 Nails: <b>${state.inv.nails}</b></div>
       <div>🔩 Rods: <b>${state.inv.rod}</b></div><div>➰ Wire: <b>${state.inv.wire}</b></div>
       <div>🎋 Bamboo: <b>${state.inv.bamboo}</b></div><div>🧱 Bricks: <b>${state.inv.bricks}</b></div>
       <div>🛍️ Cement: <b>${state.inv.cement}</b></div><div>⏳ Sand/Khoaa: <b>${state.inv.sand}/${state.inv.khoaa}</b></div>`;

  const s = state.siteStock;
  document.getElementById('site-stock-summary').innerHTML = bn
    ? `<b>সাইট স্টক:</b> ইট ${s.bricks} | সিমেন্ট ${s.cement} | বালু ${s.sand} | খোয়া ${s.khoaa} | রড ${s.rod} | কাঠ ${s.wood} | বাঁশ ${s.bamboo}`
    : `<b>Site Stock:</b> Bricks ${s.bricks} | Cement ${s.cement} | Sand ${s.sand} | Khoaa ${s.khoaa} | Rods ${s.rod} | Wood ${s.wood} | Bamboo ${s.bamboo}`;

  document.getElementById('bucket-status').textContent = `🪣 ${bn ? 'বালতি' : 'Bucket'}: ${state.bucket.type.toUpperCase()} (${state.bucket.count})`;
  document.getElementById('bike-badge').style.display = state.riding ? 'block' : 'none';
  document.getElementById('cam-btn').textContent = state.cameraMode === '3rd' ? '🎥 3rd' : '🎥 1st';
  document.getElementById('cam-mode-btn').textContent = state.cameraMode === '3rd' ? '3rd Person' : '1st Person';
  document.getElementById('shadow-toggle-btn').textContent = state.shadowsOn ? 'ON' : 'OFF';

  document.getElementById('mix-cement').textContent = state.pit.cement;
  document.getElementById('mix-sand').textContent = state.pit.sand;
  document.getElementById('mix-khoaa').textContent = state.pit.khoaa;
  document.getElementById('mix-water').textContent = state.pit.water;
  document.getElementById('mix-progress').textContent = state.pit.isMixing
    ? `${Math.round((state.pit.mixTimer / 4.0) * 100)}%`
    : (state.lang === 'bn' ? 'চালু করো' : 'Start');
  document.getElementById('mix-status').textContent = state.pit.isMixing
    ? '🔄 বাটি ঘুরছে... মসলা তৈরি হচ্ছে!'
    : (bn ? `বাটিতে তৈরি: ঢালাই ${state.pit.concreteReady} | মসলা ${state.pit.mortarReady}` : `Ready: Concrete ${state.pit.concreteReady} | Mortar ${state.pit.mortarReady}`);
}

function selectTool(idx) {
  state.tool = idx;
  document.querySelectorAll('#hotbar .slot').forEach(el => el.classList.toggle('active', Number(el.dataset.tool) === idx));
  const colors = [0xb47b44, 0x94a3b8, 0x475569, 0x0284c7];
  fpHand.material = new THREE.MeshStandardMaterial({ color: colors[idx] });
}

function toggleCameraMode() {
  state.cameraMode = state.cameraMode === '3rd' ? '1st' : '3rd';
  showToast(state.cameraMode === '3rd' ? '🎥 3rd-Person Camera' : '🎥 1st-Person Camera');
  saveGame();
  updateHUD();
}

function toggleFullMap() {
  if (!state.started || state.modalOpen || state.settingsOpen || state.inCutscene) return;
  state.mapOpen = !state.mapOpen;
  mapModal.style.display = state.mapOpen ? 'flex' : 'none';
  if (state.mapOpen && document.pointerLockElement) document.exitPointerLock();
}

function toggleSettings() {
  if (!state.started || state.modalOpen || state.mapOpen || state.inCutscene) return;
  state.settingsOpen = !state.settingsOpen;
  settingsModal.style.display = state.settingsOpen ? 'flex' : 'none';
  if (state.settingsOpen && document.pointerLockElement) document.exitPointerLock();
  updateHUD();
}

function drawMapCanvas(ctx, size, playerX, playerZ, playerYaw, truckVisible, lang = 'en') {
  if (!ctx) return;
  const now = performance.now();
  if (size < 200 && now - (ctx._lastDraw || 0) < 100) return;
  ctx._lastDraw = now;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, size, size);
  const toX = x => ((x + 195) / 390) * size;
  const toZ = z => ((z + 195) / 390) * size;

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, toX(-165), size);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.strokeRect(toX(-190), toZ(-190), toX(190) - toX(-190), toZ(190) - toZ(-190));

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = size > 200 ? 6 : 2.5;
  ROAD_SEGMENTS.forEach(r => {
    ctx.beginPath();
    ctx.moveTo(toX(r.x1), toZ(r.z1));
    ctx.lineTo(toX(r.x2), toZ(r.z2));
    ctx.stroke();
  });

  MAP_LOCATIONS.forEach(loc => {
    const lx = toX(loc.x), lz = toZ(loc.z);
    ctx.fillStyle = loc.color;
    ctx.beginPath();
    ctx.arc(lx, lz, size > 200 ? 6.5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = size > 200 ? 'bold 10.5px sans-serif' : 'bold 7.5px sans-serif';
    ctx.textAlign = 'center';
    const nm = lang === 'bn' ? loc.nameBn : loc.nameEn;
    ctx.fillText(size > 200 ? `${loc.icon} ${nm}` : nm, lx, lz - (size > 200 ? 9 : 4.5));
  });

  ctx.fillStyle = '#4ade80';
  ctx.fillRect(toX(bikeGroup.position.x) - 3, toZ(bikeGroup.position.z) - 3, 6, 6);
  if (truckVisible) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(toX(truckGroup.position.x) - 4, toZ(truckGroup.position.z) - 6, 8, 12);
  }

  const px = toX(playerX), pz = toZ(playerZ);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(px, pz, size > 200 ? 6 : 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, pz);
  ctx.lineTo(px - Math.sin(playerYaw) * 10, pz - Math.cos(playerYaw) * 10);
  ctx.stroke();
}

// --- Cutscene & Shop System ---
let activeCutscene = null;

// বাংলা ভয়েস থাকলে সেটা বেছে নেয়; বক্তা অনুযায়ী গলার সুর বদলায়
function speakBengaliHint(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const bnVoice = voices.find(v => v.lang.toLowerCase().startsWith('bn'));
    if (bnVoice) u.voice = bnVoice;
    u.lang = bnVoice ? bnVoice.lang : 'bn-BD';
    const who = csSpeaker ? csSpeaker.textContent : '';
    if (who.includes('মালিক')) { u.pitch = 0.75; u.rate = 0.95; }
    else if (who.includes('ম্যানেজার')) { u.pitch = 0.85; u.rate = 0.97; }
    else { u.pitch = 1.0; u.rate = 1.0; }
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function startCutscene(type, onFinish) {
  state.inCutscene = true;
  state.bikeSpeed = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  hud.style.display = 'none';
  cutsceneUI.style.display = 'block';

  let steps = [];
  if (type === 'malik_house') {
    const pillarsDone = pillars.every(p => p.stage === 'done');
    const wallsDone = pillarsDone && wallBricks.every(w => w.built);
    const roofDone = roofData.stage === 'done';
    let playerLine = 'আসসালামু আলাইকুম আঙ্কেল! আমাদের সাইটে ইট, সিমেন্ট আর রড শেষ হয়ে গেছে, কাজের জন্য টাকা লাগবে।';
    let malikLine = 'ওয়ালাইকুম আসসালাম! কোনো চিন্তা নাই বাবা, এই নাও কাজের টাকা—মন দিয়ে ভালো করে কাজ করো!';
    if (roofDone && !state.malikClaimed[3]) {
      playerLine = 'আঙ্কেল, বাড়ির ছাদ আর সম্পূর্ণ কাজ শেষ হয়ে গেছে! ফাইনাল বিলটা দিলে ভালো হতো।';
      malikLine = 'মাশাআল্লাহ! দারুণ কাজ করেছো বাবা, এই নাও তোমার ফাইনাল ৬,০০০ টাকা বোনাস বিল!';
    } else if (wallsDone && !state.malikClaimed[2]) {
      playerLine = 'আঙ্কেল, সব দেয়াল গাঁথা শেষ! এখন বাঁশ আর কাঠ কিনে ছাদ ঢালাইয়ের জন্য টাকা দরকার।';
      malikLine = 'খুব ভালো! এই নাও ছাদের জন্য ৪,৫০০ টাকা নিয়ে যাও!';
    } else if (pillarsDone && !state.malikClaimed[1]) {
      playerLine = 'আঙ্কেল, ৪টি পিলার তৈরি হয়ে গেছে! এখন ইট দিয়ে দেয়াল গাঁথার জন্য টাকা লাগবে।';
      malikLine = 'চমৎকার! এই নাও ৪,০০০ টাকা, দ্রুত দেয়ালের কাজ শুরু করো!';
    }
    steps = [
      { dur: 2.0, walk: true, speaker: '🏠 মালিকের বাসা', text: 'মালিক টিভি দেখছেন আর টেবিলে বসে ভাত খাচ্ছেন...' },
      { dur: 3.6, sit: true, speaker: '👷 রাজমিস্ত্রি (তুমি)', text: playerLine },
      { dur: 3.5, sit: true, speaker: '🧔 মালিক (আঙ্কেল)', text: malikLine }
    ];
  } else {
    const names = { fac_cement: 'সিমেন্ট', fac_steel: 'রড', fac_bricks: 'লাল ইট', fac_sand: 'বালু ও খোয়া', fac_wood: 'কাঠ ও বাঁশ' };
    const item = names[type] || 'মালামাল';
    steps = [
      { dur: 1.6, walk: true, speaker: '🏭 ফ্যাক্টরি গেট', text: 'গেটের দরজা দিয়ে ম্যানেজারের অফিসে প্রবেশ করছো...' },
      { dur: 3.0, sit: false, speaker: '👷 রাজমিস্ত্রি (তুমি)', text: `সালাম ভাই! আমাদের সাইটে ${item} দরকার, ট্রাকে অর্ডার নিবেন?` },
      { dur: 2.8, sit: false, speaker: '👔 ফ্যাক্টরি ম্যানেজার', text: 'জি ভাই অবশ্যই! অর্ডার ফর্ম পূরণ করে টাকা দিয়ে দেন, আমাদের ট্রাক রওনা হয়ে যাবে!' }
    ];
  }

  activeCutscene = { type, steps, stepIdx: 0, timer: 0, onFinish };
  csSpeaker.textContent = steps[0].speaker;
  csText.textContent = steps[0].text;
}

function endCutscene() {
  if (!activeCutscene) return;
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
  const cb = activeCutscene.onFinish;
  activeCutscene = null;
  state.inCutscene = false;
  cutsceneUI.style.display = 'none';
  hud.style.display = 'block';
  if (cb) cb();
}

function placeOrder(label, delaySec, payload) {
  state.activeOrders.push({ label, timeLeft: delaySec, payload });
  AudioSys.cash();
  showToast(state.lang === 'bn'
    ? `📋 ${trBn(label)} অর্ডার হয়েছে! ট্রাক আসবে ${formatTime(delaySec)} মিনিটে`
    : `📋 ${label} ordered! Truck arrives in ${formatTime(delaySec)}`);
  saveGame();
  updateHUD();
}

function openBuildingModal(type) {
  state.modalOpen = true;
  if (document.pointerLockElement) document.exitPointerLock();
  shopModal.style.display = 'flex';
  const container = document.getElementById('shop-items-container');
  container.innerHTML = '';

  const pillarsDone = pillars.every(p => p.stage === 'done');
  const wallsDone = pillarsDone && wallBricks.every(w => w.built);
  const roofDone = roofData.stage === 'done';

  const configs = {
    malik_house: {
      title: '🏠 Owner\'s House (মালিকের বাসা)',
      items: [
        { name: '💵 Installment 1: Starting Advance', desc: 'For Cement, Sand, Rods & Bricks', price: 0, disabled: state.malikClaimed[0], doneText: 'Claimed', fn: () => { state.malikClaimed[0] = true; state.taka += 4500; AudioSys.cash(); showToast('Owner gave +৳ 4,500 Advance!'); } },
        { name: '💵 Installment 2: Pillars Completed Bill', desc: 'Unlocks after all 4 pillars are built', price: 0, disabled: state.malikClaimed[1] || !pillarsDone, doneText: state.malikClaimed[1] ? 'Claimed' : 'Locked', fn: () => { state.malikClaimed[1] = true; state.taka += 4000; AudioSys.cash(); showToast('Owner paid +৳ 4,000!'); } },
        { name: '💵 Installment 3: Walls & Roof Bill', desc: 'Unlocks after brick walls are built', price: 0, disabled: state.malikClaimed[2] || !wallsDone, doneText: state.malikClaimed[2] ? 'Claimed' : 'Locked', fn: () => { state.malikClaimed[2] = true; state.taka += 4500; AudioSys.cash(); showToast('Owner paid +৳ 4,500!'); } },
        { name: '💵 Installment 4: Final Completion Bonus', desc: 'Unlocks after Roof is stripped & done', price: 0, disabled: state.malikClaimed[3] || !roofDone, doneText: state.malikClaimed[3] ? 'Claimed' : 'Locked', fn: () => { state.malikClaimed[3] = true; state.taka += 6000; AudioSys.cash(); showToast('Congrats! Owner paid +৳ 6,000 Final Bonus!'); } },
        { name: '🛠️ Small Repair Side-Job', desc: 'Earn extra money anytime (+৳ 150)', price: 0, fn: () => { state.taka += 150; AudioSys.cash(); showToast('Earned +৳ 150!'); } }
      ]
    },
    fac_cement: { title: '🏭 Meghna Cement Factory', items: [{ name: '🚛 50 Bags Cement (Truck Delivery)', desc: 'Arrives at site in 2:00', price: 1800, fn: () => placeOrder('50 Cement Bags', 120, { cement: 50 }) }] },
    fac_steel: { title: '⚙️ BSRM Steel Rod Mill', items: [{ name: '🚛 40 Steel Rods (Truck Delivery)', desc: 'Arrives at site in 1:30', price: 1600, fn: () => placeOrder('40 Steel Rods', 90, { rod: 40 }) }] },
    fac_bricks: { title: '🧱 Padma Brick Kiln', items: [{ name: '🚛 100 Red Bricks (Truck Delivery)', desc: 'Arrives at site in 1:30', price: 900, fn: () => placeOrder('100 Red Bricks', 90, { bricks: 100 }) }] },
    fac_sand: { title: '⏳ River Sand & Khoaa Ghat', items: [{ name: '🚛 1 Truck Sand (50) + Khoaa (40)', desc: 'Arrives at site in 1:30', price: 1000, fn: () => placeOrder('50 Sand & 40 Khoaa', 90, { sand: 50, khoaa: 40 }) }] },
    fac_wood: {
      title: '🪵 Sawmill & Bamboo Depot',
      items: [
        { name: '🚛 20 Wood Planks + 20 Bamboo (Truck)', desc: 'Arrives at site in 1:15', price: 950, fn: () => placeOrder('20 Wood & 20 Bamboo', 75, { wood: 20, bamboo: 20 }) },
        { name: '🪚 Hand-Saw 2 Planks Yourself', desc: 'Earn +2 Wood Planks & +৳ 20 wage', price: 0, fn: () => { state.inv.wood += 2; state.taka += 20; AudioSys.saw(); showToast('+2 Wood & +৳ 20!'); } }
      ]
    },
    shop_hardware: {
      title: '🔩 Hardware, Workers & Machines',
      items: [
        { name: '📌 15 Nails', desc: 'For hammering shuttering & ceiling planks', price: 45, fn: () => { state.inv.nails += 15; AudioSys.cash(); showToast('+15 Nails!'); } },
        { name: '➰ 10 Binding Wire', desc: 'For tying pillar & roof rebar', price: 40, fn: () => { state.inv.wire += 10; AudioSys.cash(); showToast('+10 Wire!'); } },
        { name: '🚧 Concrete Mixer Machine', desc: 'Auto-mixes Mortar at your site!', price: 450, disabled: state.mixerBought, doneText: 'Owned', fn: () => { state.mixerBought = true; mixerGroup.visible = true; AudioSys.cash(); showToast('Concrete Mixer Installed!'); } },
        { name: '👷 Hire Helper Rahim', desc: 'Helps tie pillar rebar automatically', price: 500, disabled: state.helperHired, doneText: 'Hired', fn: () => { state.helperHired = true; helperGroup.root.visible = true; AudioSys.cash(); showToast('Helper Rahim Joined!'); } },
        { name: '🧱 Hire Mason Karim', desc: 'Helps lay brick walls automatically', price: 700, disabled: state.painterHired, doneText: 'Hired', fn: () => { state.painterHired = true; painterGroup.root.visible = true; AudioSys.cash(); showToast('Mason Karim Joined!'); } }
      ]
    }
  };

  const cfg = configs[type];
  document.getElementById('shop-title').textContent = trBn(cfg.title);
  cfg.items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'shop-item';
    div.innerHTML = `<div><h4>${trBn(item.name)}</h4><small>${trBn(item.desc)}</small></div>`;
    const btn = document.createElement('button');
    btn.className = 'buy-btn';
    if (item.disabled) {
      btn.textContent = trBn(item.doneText || 'Locked');
      btn.disabled = true;
    } else {
      btn.textContent = item.price === 0 ? trBn('Claim / Work') : `৳ ${item.price.toLocaleString('en-IN')}`;
      btn.disabled = state.taka < item.price;
    }
    btn.addEventListener('click', () => {
      if (!item.disabled && state.taka >= item.price) {
        state.taka -= item.price;
        item.fn();
        saveGame();
        updateHUD();
        openBuildingModal(type);
      }
    });
    div.appendChild(btn);
    container.appendChild(div);
  });
  updateHUD();
}