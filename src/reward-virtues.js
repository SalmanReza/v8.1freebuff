/* v4.1.0 reward grammar: the vetted list of virtues. Every entry is a real Qur’an verse or a sahih hadith from
   Sahih al-Bukhari or Sahih Muslim (hadith numbers as on sunnah.com). The grammar may reword a virtue (the phrasings
   below are all faithful to the source) but never invents one, never adds a reference, and never shows a virtue
   for a prayer it does not belong to. Phrasings never name the prayer itself (the opener does), so a line names
   the marked prayer exactly once. {X} is the partner prayer named by the source (Fajr <-> Asr, Fajr <-> Isha).
   `only` limits a virtue to Eid al-Fitr or Eid al-Adha. */

export const VIRTUES = {
  /* ---- the five daily prayers, any of them ---- */
  g_river: {
    ref: 'Sahih al-Bukhari 528; Sahih Muslim 667',
    gist: 'The five prayers are like a river at one’s door in which one bathes five times a day; by them Allah wipes away sins.',
    en: [
      'the five prayers are like [bathing|washing] in a river at your door five times a day',
      'by the five prayers Allah [wipes away|washes away|erases] sins, like a river at your door',
      'like a river at your door you bathe in five times a day, no [dirt|grime] [is left|remains]',
      'the five [daily] prayers [wash|cleanse] like a river [running|flowing] by your door'
    ],
    bn: [
      'পাঁচ ওয়াক্ত নামাজ যেন দরজার পাশের নদী, যাতে দিনে পাঁচবার গোসল [করা হয়|হয়]',
      'পাঁচ ওয়াক্ত নামাজ দিয়ে আল্লাহ গুনাহ [মুছে দেন|ধুয়ে দেন], দরজার পাশের নদীর মতো',
      'দরজার পাশের নদীতে দিনে পাঁচবার গোসল করলে [ময়লা|একটুও ময়লা] থাকে না, পাঁচ ওয়াক্ত তেমনই',
      'পাঁচ ওয়াক্ত নামাজ [দরজার পাশে বয়ে চলা|ঘরের সামনের] নদীর মতো [পরিষ্কার করে|ধুয়ে দেয়]'
    ]
  },
  g_expiate: {
    ref: 'Sahih Muslim 233',
    gist: 'The five prayers expiate what is between them, as long as major sins are avoided.',
    en: [
      'the five prayers [wipe out|erase|clear|wash away] the sins between them while major sins are avoided',
      'each prayer [wipes out|erases|clears|washes away] the sins since the last, as long as major sins are avoided'
    ],
    bn: [
      'কবিরা গুনাহ এড়িয়ে চললে পাঁচ ওয়াক্ত নামাজ মাঝের গুনাহগুলো [মুছে দেয়|মাফ করিয়ে দেয়|ধুয়ে দেয়]',
      'কবিরা গুনাহ থেকে বাঁচলে এক নামাজ থেকে পরের নামাজ পর্যন্ত গুনাহ [মুছে যায়|মাফ হয়|ধুয়ে যায়]',
      '[যতক্ষণ|যদি] কবিরা গুনাহ এড়ানো [হয়|যায়], পাঁচ ওয়াক্ত মাঝের গুনাহের কাফফারা'
    ]
  },
  g_time: {
    ref: 'Sahih al-Bukhari 527; Sahih Muslim 85',
    gist: 'The deed most beloved to Allah is prayer at its proper time.',
    en: [
      'the deed most beloved to Allah is prayer [on|at] its [proper|right] time',
      'prayer [on|at] its [proper|right] time is the deed Allah loves most',
      'no deed is dearer to Allah than prayer [on|at] its time'
    ],
    bn: [
      'আল্লাহর কাছে [সবচেয়ে|সবার চেয়ে] প্রিয় আমল হলো [সময়মতো|ওয়াক্তমতো] নামাজ',
      '[সময়মতো|ওয়াক্তমতো] নামাজই আল্লাহর [সবচেয়ে|সবার চেয়ে] প্রিয় আমল',
      '[সময়মতো|ওয়াক্তমতো] পড়া নামাজের চেয়ে প্রিয় আমল আল্লাহর কাছে নেই'
    ]
  },
  g_prostrate: {
    ref: 'Sahih Muslim 482',
    gist: 'The nearest a servant is to his Lord is when he is prostrating.',
    en: [
      'in prostration you are [nearest|closest] to your Lord',
      'a servant is never [nearer|closer] to his Lord than in [sujud|prostration]',
      'the [nearest|closest] you [come|get] to your Lord is [in prostration|in sujud]',
      '[sujud|prostration] is where a servant is [nearest|closest] to his Lord'
    ],
    bn: [
      'সিজদায় বান্দা তার রবের সবচেয়ে [কাছে|নিকটে] থাকে',
      'রবের সবচেয়ে [কাছে|নিকটে] [যাওয়া যায়|পৌঁছানো যায়] সিজদায়',
      'বান্দা রবের [সবচেয়ে কাছে|সবচেয়ে নিকটে] থাকে [সিজদার সময়|সিজদারত অবস্থায়]'
    ]
  },
  g_degree: {
    ref: 'Sahih Muslim 488',
    gist: 'Every prostration made for Allah raises one a degree and removes a sin.',
    en: [
      'every prostration [raises you a degree|lifts you one degree] and [removes|erases|wipes away] a sin',
      'each [sujud|prostration] for Allah raises a degree and [removes|erases|wipes away] a sin'
    ],
    bn: [
      'আল্লাহর জন্য প্রতিটি সিজদায় এক ধাপ মর্যাদা বাড়ে, একটি গুনাহ [মুছে যায়|ঝরে যায়|মাফ হয়]',
      'প্রতিটি সিজদা একটি [মর্যাদা|ধাপ মর্যাদা] বাড়ায় আর একটি গুনাহ [মুছে দেয়|মিটিয়ে দেয়]',
      'প্রতিটি সিজদায় [মর্যাদা এক ধাপ ওঠে|এক ধাপ মর্যাদা ওঠে], [একটি|একটা] গুনাহ [মুছে যায়|ঝরে যায়]'
    ]
  },
  g_patience: {
    ref: 'Qur’an 2:45',
    gist: 'Seek help through patience and prayer.',
    en: [
      'the Qur’an [says|tells us] to seek help through patience and prayer',
      'patience and prayer are the help the Qur’an points to',
      'seek help in patience and prayer, the Qur’an [says|teaches]'
    ],
    bn: [
      'কুরআন বলে, “ধৈর্য আর নামাজের [মাধ্যমে|মধ্য দিয়ে] সাহায্য চাও”',
      'ধৈর্য আর নামাজেই সাহায্য চাইতে [বলেছে|শিখিয়েছে] কুরআন',
      'ধৈর্য ও নামাজের মাধ্যমে সাহায্য চাওয়ার কথা কুরআনেই [আছে|বলা আছে]'
    ]
  },
  g_restrain: {
    ref: 'Qur’an 29:45',
    gist: 'Prayer restrains from immorality and wrongdoing.',
    en: [
      'prayer [keeps you from|holds you back from|guards you from] [indecency and wrongdoing|shameful and wrong deeds]',
      'the Qur’an [says|tells us] prayer restrains from indecency and wrongdoing'
    ],
    bn: [
      'নামাজ অশ্লীলতা ও অন্যায় থেকে [বিরত রাখে|দূরে রাখে|আগলে রাখে]',
      'কুরআন বলে, নামাজ অশ্লীল ও মন্দ কাজ থেকে [বিরত রাখে|দূরে রাখে]',
      'অশ্লীলতা আর মন্দ থেকে নামাজ [ফিরিয়ে রাখে|দূরে রাখে]'
    ]
  },
  g_remember: {
    ref: 'Qur’an 20:14',
    gist: 'Establish prayer for My remembrance.',
    en: [
      'the Qur’an [calls for|asks for] prayer for His remembrance',
      'prayer is [kept|established] for His remembrance, as the Qur’an says'
    ],
    bn: [
      'কুরআনে আছে, “আমার স্মরণের জন্য নামাজ কায়েম করো”',
      'আল্লাহর স্মরণের জন্যই নামাজ, কুরআন এ কথাই [বলে|শেখায়]',
      'নামাজ আল্লাহকে স্মরণ করার জন্যই, [কুরআনের কথা|কুরআনে বলা আছে]'
    ]
  },

  /* ---- Fajr (and its partners) ---- */
  f_protect: {
    ref: 'Sahih Muslim 657',
    gist: 'Whoever prays the morning prayer is under the protection of Allah.',
    en: [
      'whoever prays it is under Allah’s [protection|safekeeping|care]',
      'it places you under Allah’s [protection|safekeeping|care]',
      'the one who prays it [stays|is] in Allah’s [protection|safekeeping|care]',
      'praying it puts you in Allah’s [protection|safekeeping|care] [today|for the day]'
    ],
    bn: [
      'যে এটি পড়ে, সে আল্লাহর [জিম্মায়|হেফাজতে|নিরাপত্তায়] থাকে',
      'এই নামাজ আপনাকে আল্লাহর [জিম্মায়|হেফাজতে|নিরাপত্তায়] রাখে',
      'এটি পড়লে আল্লাহর [জিম্মায়|হেফাজতে|নিরাপত্তায়] থাকা হয়'
    ]
  },
  f_twocool: {
    ref: 'Sahih al-Bukhari 574; Sahih Muslim 635',
    gist: 'Whoever prays the two cool prayers (Fajr and Asr) will enter Paradise.',
    en: [
      'whoever prays it and {X}, the two cool prayers, will enter Paradise',
      'this and {X} are the two cool prayers [that lead|leading] to Paradise',
      'praying it and {X}, the two cool prayers, [opens the way|leads] to Paradise'
    ],
    bn: [
      'যে এটি আর {X} পড়ে, সে জান্নাতে প্রবেশ করবে',
      'এটি আর {X}, এই দুই ঠান্ডা সময়ের নামাজ জান্নাতে [নিয়ে যায়|পৌঁছে দেয়]',
      'দুই ঠান্ডা সময়ের নামাজ, এটি আর {X}, [জান্নাতের পথ|জান্নাতে নেওয়ার নামাজ]'
    ]
  },
  f_fire: {
    ref: 'Sahih Muslim 634',
    gist: 'No one who prays before sunrise and before sunset will enter the Fire.',
    en: [
      'no one who prays before sunrise and before sunset will enter the Fire',
      'praying before sunrise and before sunset keeps one [from|out of] the Fire'
    ],
    bn: [
      'যে সূর্যোদয় ও সূর্যাস্তের আগে নামাজ পড়ে, সে জাহান্নামে [প্রবেশ করবে না|যাবে না]',
      'সূর্যোদয় ও সূর্যাস্তের আগের নামাজ জাহান্নাম থেকে [বাঁচায়|রক্ষা করে|দূরে রাখে]'
    ]
  },
  f_witnessed: {
    ref: 'Qur’an 17:78',
    gist: 'The recitation at dawn is ever witnessed.',
    en: [
      'the Qur’an [says|tells us] the recitation at dawn is ever witnessed',
      'the dawn recitation is [ever] witnessed, as the Qur’an says'
    ],
    bn: [
      'কুরআন বলে, ভোরের [তিলাওয়াত|কুরআন পাঠ] প্রত্যক্ষ করা হয়',
      'ভোরের [কুরআন পাঠ|তিলাওয়াত] প্রত্যক্ষ করা হয়, [কুরআনেই আছে|কুরআনের কথা]'
    ]
  },
  f_angels: {
    ref: 'Sahih al-Bukhari 555; Sahih Muslim 632',
    gist: 'Angels of the night and of the day gather at Fajr and Asr and report that they left the servants praying.',
    en: [
      'the angels of night and day [gather|meet] at it and at {X}',
      'the angels [report back|tell their Lord] that they left you praying',
      'at it and {X} the angels of night and day [gather|meet]'
    ],
    bn: [
      'রাত ও দিনের ফেরেশতারা এই সময়ে আর {X:gen} সময় [একত্র হন|মিলিত হন]',
      'ফেরেশতারা গিয়ে জানান, তাঁরা আপনাকে [নামাজরত অবস্থায়|নামাজে] রেখে এসেছেন'
    ]
  },
  f_crawl: {
    ref: 'Sahih al-Bukhari 657; Sahih Muslim 651',
    gist: 'If people knew what is in Isha and Fajr, they would come to them even crawling.',
    en: [
      'if people knew what lies in it and {X}, they would come even crawling',
      'people would come to it and {X} even crawling, if they knew [their reward|what they hold]'
    ],
    bn: [
      'এটি আর {X:gen} [মর্যাদা|সওয়াব] জানলে মানুষ হামাগুড়ি দিয়ে হলেও আসত',
      'এর আর {X:gen} [সওয়াব|মর্যাদা] জানলে মানুষ হামাগুড়ি দিয়ে হলেও [আসত|হাজির হতো]'
    ]
  },

  /* ---- Dhuhr ---- */
  d_decline: {
    ref: 'Qur’an 17:78',
    gist: 'Establish prayer from the decline of the sun until the darkness of the night.',
    en: [
      'the Qur’an [calls for|commands] prayer from the sun’s decline',
      'prayer from the sun’s decline is [commanded|called for] in the Qur’an',
      'pray from the sun’s decline, the Qur’an [says|commands]'
    ],
    bn: [
      'কুরআনে সূর্য ঢলে পড়ার সময় থেকে নামাজ কায়েমের নির্দেশ [আছে|এসেছে]',
      '“সূর্য ঢলে পড়লে নামাজ কায়েম করো”, [কুরআনের নির্দেশ|কুরআন এমনই বলে]'
    ]
  },
  d_noon: {
    ref: 'Qur’an 30:18',
    gist: 'To Him belongs all praise in the heavens and the earth, at night and when you are at noon.',
    en: [
      'the Qur’an [says|tells us] all praise is His, at night and at noon',
      'praise belongs to Him at noon too, as the Qur’an says'
    ],
    bn: [
      'কুরআন বলে, রাতে ও দুপুরে সব প্রশংসা [তাঁরই|আল্লাহরই]',
      'দুপুরেও সব প্রশংসা আল্লাহর, কুরআন এ কথা [বলে|জানায়]'
    ]
  },

  /* ---- Asr ---- */
  a_middle: {
    ref: 'Qur’an 2:238; Sahih Muslim 627',
    gist: 'Guard the prayers, and the middle prayer; the middle prayer is Asr.',
    en: [
      'it is the middle prayer the Qur’an asks us to guard [closely|especially|with care]',
      'the Qur’an singles out the middle prayer, and this is the one'
    ],
    bn: [
      'কুরআন যে মধ্যবর্তী নামাজ বিশেষভাবে হেফাজত করতে বলেছে, এটিই [সেটি|সেই নামাজ]',
      'এটিই সেই মধ্যবর্তী নামাজ, যা [যত্নে|গুরুত্ব দিয়ে|বিশেষ যত্নে] রাখতে বলেছে কুরআন'
    ]
  },

  /* ---- Maghrib ---- */
  m_evening: {
    ref: 'Qur’an 30:17',
    gist: 'So glorify Allah when you reach the evening and when you reach the morning.',
    en: [
      'the Qur’an [says|tells us] to glorify Allah as evening comes',
      'glorifying Allah [at evening|as evening falls] is in the Qur’an'
    ],
    bn: [
      'কুরআন বলে, সন্ধ্যায় আল্লাহর পবিত্রতা ঘোষণা করতে',
      'সন্ধ্যায় আল্লাহর [তাসবিহর|পবিত্রতা ঘোষণার] কথা কুরআনেই আছে'
    ]
  },
  m_ends: {
    ref: 'Qur’an 11:114',
    gist: 'Establish prayer at the two ends of the day and in some hours of the night; good deeds do away with misdeeds.',
    en: [
      'of prayer at the day’s ends, the Qur’an says good deeds [wipe out|erase] misdeeds',
      'the Qur’an ties prayer at the ends of the day to good deeds [wiping out|erasing] misdeeds'
    ],
    bn: [
      'দিনের প্রান্তের নামাজ প্রসঙ্গে কুরআন বলে, নেক কাজ মন্দ কাজ [মুছে দেয়|মিটিয়ে দেয়]',
      'কুরআনে দিনের দুই প্রান্তে নামাজের কথা, আর নেক কাজ মন্দকে [মুছে দেয়|মিটিয়ে দেয়]'
    ]
  },

  /* ---- Isha ---- */
  i_night: {
    ref: 'Qur’an 11:114',
    gist: 'Establish prayer in some hours of the night; good deeds do away with misdeeds.',
    en: [
      'the Qur’an calls for prayer in the hours of the night, and good deeds [wipe out|erase] misdeeds',
      'the Qur’an asks for prayer in the night’s hours, saying good deeds [wipe out|erase] misdeeds'
    ],
    bn: [
      'কুরআনে রাতের প্রহরে নামাজের কথা আছে, আর নেক কাজ মন্দকে [মুছে দেয়|মিটিয়ে দেয়]',
      'কুরআন বলে, “রাতের প্রহরে নামাজ কায়েম করো, নেক কাজ মন্দ [মুছে দেয়|মিটিয়ে দেয়]”'
    ]
  },
  i_dark: {
    ref: 'Qur’an 17:78',
    gist: 'Establish prayer from the decline of the sun until the darkness of the night.',
    en: [
      'the Qur’an [calls for|commands] prayer until the darkness of the night',
      'prayer into the [dark|darkness] of night is [commanded|called for] in the Qur’an'
    ],
    bn: [
      'কুরআনে রাতের অন্ধকার পর্যন্ত নামাজ কায়েমের নির্দেশ [আছে|এসেছে]',
      'রাতের [আঁধার নামা|অন্ধকার ঘনানো] পর্যন্ত নামাজ, কুরআনের নির্দেশ'
    ]
  },

  /* ---- Jumu‘ah (Fridays only) ---- */
  j_hasten: {
    ref: 'Qur’an 62:9',
    gist: 'When the call is made for prayer on Friday, hasten to the remembrance of Allah.',
    en: [
      'the Qur’an [tells|calls] believers to hasten to Allah’s remembrance at Friday’s call',
      'at Friday’s call the Qur’an says [hasten|hurry] to Allah’s remembrance'
    ],
    bn: [
      'কুরআন বলে, “শুক্রবারের আজান হলে আল্লাহর স্মরণের দিকে [দ্রুত যাও|ছুটে যাও]”',
      'শুক্রবারের আজানে আল্লাহর স্মরণে [ছুটে যেতে|দ্রুত যেতে] [বলেছে|ডেকেছে] কুরআন'
    ]
  },
  j_forgive: {
    ref: 'Sahih Muslim 857',
    gist: 'Whoever comes to Jumu‘ah and listens attentively is forgiven what is between it and the next Friday, and three more days.',
    en: [
      'listening [attentively|in silence] brings forgiveness until next Friday and three days more',
      'for one who listens [attentively|in silence], sins until next Friday and three days more are forgiven'
    ],
    bn: [
      'মনোযোগ দিয়ে খুতবা শুনলে পরের শুক্রবার পর্যন্ত, আরও তিন দিনের গুনাহ [মাফ হয়|ক্ষমা হয়]',
      'চুপচাপ মন দিয়ে শুনলে পরের শুক্রবার আর বাড়তি তিন দিনের গুনাহ [মাফ হয়|ক্ষমা হয়]'
    ]
  },
  j_between: {
    ref: 'Sahih Muslim 233',
    gist: 'From one Friday prayer to the next is an expiation for what is between them, as long as major sins are avoided.',
    en: [
      'Friday to Friday [wipes out|erases] the sins between, while major sins are avoided',
      'from one Friday to the next, sins in between are [wiped out|erased] while major ones are avoided'
    ],
    bn: [
      'কবিরা গুনাহ এড়ালে এক শুক্রবার থেকে আরেক শুক্রবারের মাঝের গুনাহ [মুছে যায়|মাফ হয়]',
      'এক শুক্রবার থেকে পরের শুক্রবার, মাঝের গুনাহ [মুছে যায়|মাফ হয়] যদি কবিরা এড়ানো হয়'
    ]
  },
  j_bestday: {
    ref: 'Sahih Muslim 854',
    gist: 'The best day on which the sun rises is Friday.',
    en: [
      'Friday is the best day the sun rises [on|upon]',
      'of all days the sun rises [on|upon], Friday is the best'
    ],
    bn: [
      'সূর্য ওঠা দিনগুলোর মধ্যে শুক্রবারই [সেরা|উত্তম]',
      'যত দিনে সূর্য ওঠে, তার মধ্যে শুক্রবারই [উত্তম|সেরা]'
    ]
  },

  /* ---- Duha ---- */
  du_charity: {
    ref: 'Sahih Muslim 720',
    gist: 'Every morning charity is due for every joint; two rak‘ahs of Duha suffice for all of it.',
    en: [
      'each morning every joint owes a charity, and two rak‘ahs of it [cover|settle] it all',
      'two rak‘ahs of it [fulfil|cover] the charity owed for every joint of your body'
    ],
    bn: [
      'প্রতি সকালে শরীরের প্রতিটি জোড়ার সদকা পাওনা হয়, আর এর দুই রাকাত সবটা [পূরণ করে|আদায় করে]',
      'এর দুই রাকাতেই শরীরের সব জোড়ার সকালের সদকা [আদায় হয়ে যায়|পূরণ হয়ে যায়]'
    ]
  },
  du_advice: {
    ref: 'Sahih al-Bukhari 1178; Sahih Muslim 721',
    gist: 'Abu Hurairah was advised three things he would not leave: fasting three days a month, two rak‘ahs of Duha, and Witr before sleeping.',
    en: [
      'it is one of three things Abu Hurairah was advised never to [leave|drop]',
      'Abu Hurairah was advised to keep it, one of three things he never [left|dropped]'
    ],
    bn: [
      'এটি সেই তিন আমলের একটি, যা আবু হুরায়রা (রা.) কখনো না ছাড়ার উপদেশ পেয়েছিলেন',
      'আবু হুরায়রা (রা.) যে তিনটি আমল কখনো [ছাড়েননি|ত্যাগ করেননি], এটি তার একটি'
    ]
  },
  du_turn: {
    ref: 'Sahih Muslim 748',
    gist: 'The prayer of those who often turn to Allah (awwabin) is when the young camels feel the heat of the sun.',
    en: [
      'prayed as the sun grows hot, it is the prayer of those who often turn to Allah',
      'it is the prayer of those who [turn|keep turning] to Allah, offered when the sun grows hot'
    ],
    bn: [
      'রোদ তেতে উঠলে পড়া এটি আল্লাহর দিকে বারবার ফেরা মানুষের নামাজ',
      'আল্লাহর দিকে বারবার ফেরা মানুষের নামাজ এটি, রোদ [চড়লে|তেতে উঠলে] পড়া হয়'
    ]
  },

  /* ---- voluntary prayers in general ---- */
  o_near: {
    ref: 'Sahih al-Bukhari 6502',
    gist: 'My servant keeps drawing near to Me with voluntary deeds until I love him (hadith qudsi).',
    en: [
      'voluntary prayer draws you nearer to Allah until He loves you',
      'by voluntary deeds a servant keeps drawing [near|nearer] until Allah loves him',
      'extra prayer brings you closer to Allah, until He loves you'
    ],
    bn: [
      'নফল আমলে বান্দা আল্লাহর কাছে এগোতে থাকে, এক সময় তিনি তাকে ভালোবাসেন',
      'নফল ইবাদতে বান্দা আল্লাহর এত কাছে যায় যে তিনি তাকে [ভালোবাসেন|ভালোবেসে ফেলেন]',
      'বাড়তি ইবাদতে বান্দা আল্লাহর [নৈকট্য পায়|কাছে যায়], এক সময় তিনি ভালোবাসেন'
    ]
  },
  o_consistent: {
    ref: 'Sahih al-Bukhari 6464; Sahih Muslim 783',
    gist: 'The deeds most beloved to Allah are those done regularly, even if small.',
    en: [
      'the deeds Allah loves most are the regular ones, even if small',
      'Allah loves most the deeds kept up steadily, even [small|little] ones'
    ],
    bn: [
      'আল্লাহর কাছে সবচেয়ে প্রিয় আমল নিয়মিত আমল, তা অল্প হলেও',
      'অল্প হলেও নিয়মিত আমলই আল্লাহর [সবচেয়ে প্রিয়|সবার চেয়ে প্রিয়]'
    ]
  },
  aw_forgiving: {
    ref: 'Qur’an 17:25',
    gist: 'He is ever Forgiving to those who often turn back to Him (al-awwabin).',
    en: [
      'the Qur’an says Allah is ever Forgiving to those who often turn back to Him',
      'Allah is ever Forgiving to those who keep turning back to Him, says the Qur’an'
    ],
    bn: [
      'কুরআন বলে, যারা বারবার আল্লাহর দিকে ফেরে, তিনি তাদের প্রতি অতি [ক্ষমাশীল|ক্ষমাপরায়ণ]',
      'বারবার আল্লাহর দিকে ফেরা মানুষের প্রতি তিনি অতি [ক্ষমাশীল|ক্ষমাপরায়ণ], কুরআনেই আছে'
    ]
  },

  /* ---- night prayers ---- */
  q_best: {
    ref: 'Sahih Muslim 1163',
    gist: 'The best prayer after the obligatory prayers is the prayer at night.',
    en: [
      'the best prayer after the obligatory ones is prayer at night',
      'after the obligatory prayers, none is better than [night prayer|prayer at night]'
    ],
    bn: [
      'ফরজের পরে সবচেয়ে [উত্তম|শ্রেষ্ঠ] নামাজ হলো রাতের নামাজ',
      'ফরজের পর রাতের নামাজের চেয়ে [উত্তম|শ্রেষ্ঠ] কোনো নামাজ নেই'
    ]
  },
  q_descend: {
    ref: 'Sahih al-Bukhari 1145; Sahih Muslim 758',
    gist: 'In the last third of every night Allah says: Who is calling on Me, that I may answer him?',
    en: [
      'in the last third of every night Allah asks who will call on Him, so He may answer',
      'each night, in its last third, Allah asks who is calling on Him, to answer'
    ],
    bn: [
      'প্রতি রাতের শেষ তৃতীয়াংশে আল্লাহ বলেন, “কে আমাকে ডাকবে, আমি সাড়া দেব”',
      'রাতের শেষ তৃতীয়াংশে আল্লাহ [ডাকেন|বলেন], “কে চাইবে, আমি দেব”'
    ]
  },
  q_sides: {
    ref: 'Qur’an 32:16',
    gist: 'Their sides forsake their beds; they call upon their Lord in fear and hope.',
    en: [
      'the Qur’an praises those who leave their beds to call on their Lord in fear and hope',
      'leaving the bed to call on the Lord in fear and hope is praised in the Qur’an'
    ],
    bn: [
      'কুরআন তাদের প্রশংসা করে, যারা বিছানা ছেড়ে ভয় ও আশা নিয়ে রবকে ডাকে',
      'ভয় ও আশা নিয়ে বিছানা ছেড়ে রবকে ডাকা, কুরআনে এর [প্রশংসা আছে|প্রশংসা করা হয়েছে]'
    ]
  },
  q_prostrate: {
    ref: 'Qur’an 25:64',
    gist: 'Those who spend the night prostrating and standing before their Lord.',
    en: [
      'the Qur’an praises those who spend the night prostrating and standing for their Lord',
      'spending the night in prostration and standing is praised in the Qur’an'
    ],
    bn: [
      'কুরআন তাদের প্রশংসা করে, যারা রাত কাটায় রবের জন্য সিজদায় ও দাঁড়িয়ে',
      'রবের জন্য সিজদায় আর দাঁড়িয়ে রাত কাটানো, কুরআনে এর [প্রশংসা আছে|প্রশংসা করা হয়েছে]'
    ]
  },
  q_little: {
    ref: 'Qur’an 51:17-18',
    gist: 'They used to sleep but little of the night, and before dawn they would ask forgiveness.',
    en: [
      'the Qur’an praises those who slept little at night and sought forgiveness before dawn',
      'sleeping little and seeking forgiveness before dawn is praised in the Qur’an'
    ],
    bn: [
      'কুরআন তাদের প্রশংসা করে, যারা রাতে কম ঘুমাত আর শেষরাতে ক্ষমা চাইত',
      'রাতে কম ঘুম আর শেষরাতে ক্ষমা চাওয়া, কুরআনে এর [প্রশংসা আছে|প্রশংসা করা হয়েছে]'
    ]
  },
  t_praised: {
    ref: 'Qur’an 17:79',
    gist: 'And from part of the night, pray with it as extra; it may be that your Lord will raise you to a praised station.',
    en: [
      'the Qur’an’s call to pray at night comes with the hope of a praised station',
      'in the Qur’an, night prayer is joined to the hope of a praised station'
    ],
    bn: [
      'কুরআনে রাতের এই নামাজের আহ্বানের সঙ্গে প্রশংসিত স্থানের আশা আছে',
      'রাতের বাড়তি নামাজের সঙ্গে কুরআন প্রশংসিত স্থানের আশা [দিয়েছে|শুনিয়েছে]'
    ]
  },
  t_firmer: {
    ref: 'Qur’an 73:6',
    gist: 'Rising by night is firmer in effect and more upright in speech.',
    en: [
      'the Qur’an says rising at night is firmer in effect and truer in word',
      'rising at night is firmer and truer in word, as the Qur’an says'
    ],
    bn: [
      'কুরআন বলে, রাতে ওঠা মনকে দৃঢ় করে আর কথাকে করে সঠিক',
      'রাতের জাগরণ প্রভাবে দৃঢ়, কথায় সঠিক, [কুরআনেই আছে|কুরআনের কথা]'
    ]
  },

  /* ---- Witr ---- */
  w_loves: {
    ref: 'Sahih Muslim 2677',
    gist: 'Allah is Witr (One) and loves the witr (odd).',
    en: [
      'Allah is One and loves what is odd',
      'Allah is One, and He loves what is odd in number'
    ],
    bn: [
      'আল্লাহ বেজোড়, তিনি বেজোড়কেই ভালোবাসেন',
      'আল্লাহ এক, বেজোড়, আর বেজোড়ই তাঁর [প্রিয়|পছন্দ]'
    ]
  },
  w_last: {
    ref: 'Sahih al-Bukhari 998; Sahih Muslim 751',
    gist: 'Make witr the last of your prayer at night.',
    en: [
      'it is the prayer to make the last of the night',
      'the Sunnah makes it the last prayer of the night',
      'it is meant to close the night’s prayer'
    ],
    bn: [
      'রাতের শেষ নামাজ হিসেবে এটিই রাখতে বলা হয়েছে',
      'সুন্নাহ অনুযায়ী রাতের নামাজের শেষে এটিই',
      'রাতের নামাজ এটি দিয়েই শেষ করতে [বলা হয়েছে|শেখানো হয়েছে]'
    ]
  },
  w_advice: {
    ref: 'Sahih al-Bukhari 1178; Sahih Muslim 721',
    gist: 'Abu Hurairah was advised to pray witr before sleeping, one of three things he would not leave.',
    en: [
      'praying it before sleep is one of three things Abu Hurairah was advised never to leave',
      'Abu Hurairah was advised to pray it before sleeping, and never left it'
    ],
    bn: [
      'ঘুমানোর আগে এটি পড়া সেই তিন আমলের একটি, যা আবু হুরায়রা (রা.) কখনো ছাড়েননি',
      'আবু হুরায়রা (রা.) ঘুমের আগে এটি পড়ার উপদেশ পেয়েছিলেন, আর কখনো ছাড়েননি'
    ]
  },

  /* ---- Tarawih (Ramadan only) ---- */
  tr_forgive: {
    ref: 'Sahih al-Bukhari 37; Sahih Muslim 759',
    gist: 'Whoever stands in prayer in Ramadan with faith and hoping for reward, his past sins are forgiven.',
    en: [
      'standing in prayer in Ramadan with faith and hope of reward forgives past sins',
      'whoever stands in Ramadan nights with faith and hope is forgiven past sins'
    ],
    bn: [
      'ঈমান ও সওয়াবের আশায় রমজানের রাতে নামাজে দাঁড়ালে আগের গুনাহ [মাফ হয়|ক্ষমা হয়]',
      'রমজানে ঈমান ও সওয়াবের আশায় রাত জেগে নামাজে আগের গুনাহ [মাফ হয়|ক্ষমা হয়]'
    ]
  },

  /* ---- Eid (Eid days only) ---- */
  e_sunnah: {
    ref: 'Sahih al-Bukhari 956',
    gist: 'On both Eids the Prophet went out to the prayer place and the first thing he began with was the prayer.',
    en: [
      'on both Eids the Sunnah begins the day with this prayer',
      'the Sunnah of both Eids starts the day with it'
    ],
    bn: [
      'দুই ঈদেই সুন্নাহ হলো দিনের শুরু এটি দিয়ে',
      'দুই ঈদেই দিনের শুরু হতো এটি দিয়ে, এটাই সুন্নাহ'
    ]
  },
  e_fitr: {
    ref: 'Qur’an 2:185',
    gist: 'Complete the number of days and glorify Allah for having guided you, that you may be grateful.',
    only: 'fitr',
    en: [
      'the Qur’an says to glorify Allah for His guidance and be grateful',
      'after Ramadan the Qur’an asks you to glorify Allah for guiding you'
    ],
    bn: [
      'কুরআন বলে, “হেদায়েতের জন্য আল্লাহর বড়ত্ব ঘোষণা করো আর কৃতজ্ঞ হও”',
      'রমজান শেষে হেদায়েতের জন্য আল্লাহর বড়ত্ব ঘোষণা করতে বলেছে কুরআন'
    ]
  },
  e_adha: {
    ref: 'Qur’an 108:2',
    gist: 'So pray to your Lord and sacrifice.',
    only: 'adha',
    en: [
      'the Qur’an says pray to your Lord and sacrifice',
      'pray to your Lord and sacrifice, says the Qur’an'
    ],
    bn: [
      'কুরআন বলে, “রবের উদ্দেশে সালাত আদায় করো ও কুরবানি দাও”',
      'রবের জন্য সালাত ও কুরবানি, কুরআনের নির্দেশ'
    ]
  },

  /* ---- a prayer made up later ---- */
  r_remember: {
    ref: 'Sahih al-Bukhari 597; Sahih Muslim 684',
    gist: 'Whoever forgets a prayer should pray it when he remembers; that is its expiation.',
    en: [
      'the Sunnah says to pray it when you remember, and that makes up for it',
      'praying it once remembered is its expiation, as the Sunnah teaches'
    ],
    bn: [
      'সুন্নাহ শেখায়, মনে পড়লেই পড়ে নিতে হয়, এটাই এর কাফফারা',
      'মনে পড়ামাত্র পড়ে নেওয়াই এর কাফফারা, সুন্নাহর শিক্ষা'
    ]
  }
};

const G = ['g_river', 'g_expiate', 'g_time', 'g_prostrate', 'g_degree', 'g_patience', 'g_restrain', 'g_remember'];
/** Which virtues each reward pool may speak. Jumu‘ah, Tarawih and Eid pools only open on their days. */
export const POOL_VIRTUES = {
  fajr: ['f_protect', 'f_twocool', 'f_fire', 'f_witnessed', 'f_angels', 'f_crawl', ...G],
  dhuhr: ['d_decline', 'd_noon', ...G],
  jumuah: ['j_hasten', 'j_forgive', 'j_between', 'j_bestday', 'g_prostrate', 'g_degree', 'g_remember'],
  asr: ['a_middle', 'f_twocool', 'f_fire', 'f_angels', ...G],
  maghrib: ['m_evening', 'm_ends', ...G],
  isha: ['f_crawl', 'i_night', 'i_dark', ...G],
  duha: ['du_charity', 'du_advice', 'du_turn', 'o_near', 'g_degree', 'g_prostrate'],
  awwabin: ['aw_forgiving', 'o_near', 'o_consistent', 'g_degree', 'g_prostrate'],
  qiyam: ['q_best', 'q_descend', 'q_sides', 'q_prostrate', 'q_little', 'o_near'],
  tahajjud: ['t_praised', 't_firmer', 'q_best', 'q_descend', 'q_sides', 'q_little'],
  witr: ['w_loves', 'w_last', 'w_advice', 'o_near'],
  tarawih: ['tr_forgive', 'q_best', 'g_degree', 'g_prostrate'],
  eid: ['e_sunnah', 'e_fitr', 'e_adha', 'g_prostrate', 'g_degree'],
  other: ['o_near', 'o_consistent', 'g_degree', 'g_prostrate'],
  recovered: ['r_remember', 'g_degree', 'g_prostrate', 'g_restrain', 'g_patience'],
  all_five: ['g_river', 'g_expiate', 'o_consistent']
};
/** The partner prayer a virtue names ({X}). */
export const PARTNER = {
  f_twocool: { fajr: 'asr', asr: 'fajr' },
  f_angels: { fajr: 'asr', asr: 'fajr' },
  f_crawl: { fajr: 'isha', isha: 'fajr' }
};
