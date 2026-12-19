/**
 * Multilingual structured content for Arogya Bharti Grameen Swasthya Parisheba.
 * Authored primarily in English (en) with complete Bengali (bn) and Hindi (hi) translations
 * so switching the site language updates every section dynamically.
 */

export function getLocalizedContent(section, lang) {
  return section[lang] || section.en;
}

export const aboutUsContent = {
  en: {
    badge: 'About Arogya Bharti Grameen Swasthya Parisheba',
    headline: 'Arogya Bharti Grameen Swasthya Parisheba',
    mottoHeadline: 'Healthy People, Healthy Society',
    mottoSub: 'Service to Humanity is Our Commitment',
    values: ['Health Awareness', 'Training', 'Humanity', 'Public Welfare'],
    intro:
      'Arogya Bharti Grameen Swasthya Parisheba is a public-welfare healthcare service organization dedicated to bringing primary healthcare awareness and strengthening community health support for marginalized, rural, and remote populations.',
    belief:
      'We believe that public awareness, accurate health knowledge, and humane service are the foundational conditions of a healthy society. Guided by this conviction, we are committed to enhancing the knowledge and skills of rural health workers through structured training, health awareness camps, community health programs, and public-welfare initiatives.',
    aimsTitle: 'Our Aims & Objectives',
    aimsSubtitle: 'Seven foundational goals guiding our grassroots public-health mission across India',
    aims: [
      'Increase health awareness among people living in rural, marginalized, and remote areas.',
      'Arrange structured training to enhance the knowledge, skills, and ethical standards of community health workers.',
      'Work in coordination with the government health system and public health departments.',
      'Provide the general public with accurate understanding of primary healthcare services and timely care-seeking.',
      'Build community awareness on disease prevention, balanced nutrition, hygiene, and public health.',
      'Give utmost priority to patient dignity, privacy, and human rights in every interaction.',
      'Foster a responsible healthcare service culture strictly adhering to prevailing laws and government health regulations.',
    ],
    commitmentTitle: 'Our Commitment',
    commitmentParagraphs: [
      'We believe healthcare service is not merely a profession—it is a noble responsibility toward human welfare. Therefore, serving people with empathy, honesty, dedication, and accountability is our foremost pledge.',
      'We do not encourage untrained or unauthorized medical practice. Instead, we firmly believe in proper training, continuous learning, lawful community service, and referring patients promptly to registered, qualified doctors whenever clinical intervention is needed.',
    ],
    visionTitle: 'Our Vision, Integrated Wellness & Governance',
    visionSubtitle: 'Preventive care, evidence-based guidance, data privacy, and transparent administration',
    visionPillars: [
      {
        title: 'Preventive & Integrated Health Vision',
        points: [
          'Preventive Healthcare: Prioritizing disease prevention, early screening, and healthy lifestyles alongside curative care.',
          'Integrated Wellness: Harmonizing the proven strengths of traditional Indian wellness (Ayurveda and Yoga) with modern scientific health awareness for physical, mental, and holistic wellbeing.',
          'Grassroots Empowerment: Conducting Arogya Mitra / Swasthya Parishebak training, school health programs, and yoga & awareness camps so families become informed and self-reliant.',
        ],
      },
      {
        title: 'Responsible Information & Service Standards',
        points: [
          'Accurate Health Guidance: Delivering scientifically verified lifestyle, nutrition, and primary first-aid awareness rather than misleading claims.',
          'Trained Health Workers: Equipping volunteers and rural health workers with proper orientation so they can assist communities safely in emergencies and refer appropriately.',
        ],
      },
      {
        title: 'Privacy & Transparent Governance',
        points: [
          'Data Privacy Protection: Strictly safeguarding personal and health-related information of patients and participants collected during camps, training, or on our digital platform.',
          'Transparent & Accountable Administration: Maintaining an ethical, disciplined organizational structure led by dedicated coordinators and professionals solely for public welfare.',
        ],
      },
    ],
    closingLine: 'Arogya Bharti Grameen Swasthya Parisheba — Let us come together to build an aware, healthy, and humane society.',
  },
  bn: {
    badge: 'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক পরিচিতি',
    headline: 'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক',
    mottoHeadline: 'সুস্থ মানুষ, সুস্থ সমাজ',
    mottoSub: 'মানবসেবাই আমাদের অঙ্গীকার',
    values: ['স্বাস্থ্য সচেতনতা', 'প্রশিক্ষণ', 'মানবিকতা', 'জনকল্যাণ'],
    intro:
      'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক একটি জনকল্যাণমূলক স্বাস্থ্যসেবামুখী সংগঠন। সমাজের প্রান্তিক, গ্রামীণ ও প্রত্যন্ত এলাকার মানুষের কাছে প্রাথমিক স্বাস্থ্যসেবা সম্পর্কে সচেতনতা পৌঁছে দেওয়া এবং স্বাস্থ্য পরিষেবার উন্নয়নে সম্মিলিতভাবে কাজ করাই আমাদের মূল লক্ষ্য।',
    belief:
      'আমরা বিশ্বাস করি, সুস্থ সমাজ গঠনের প্রথম শর্ত হলো সচেতনতা, সঠিক স্বাস্থ্যজ্ঞান এবং মানবিক পরিষেবা। সেই উদ্দেশ্যে গ্রামীণ স্বাস্থ্যপরিসেবকদের জ্ঞান ও দক্ষতা বৃদ্ধির জন্য প্রশিক্ষণ, স্বাস্থ্য সচেতনতা শিবির, সামাজিক স্বাস্থ্য কর্মসূচি এবং জনকল্যাণমূলক কার্যক্রম পরিচালনায় আমরা অঙ্গীকারবদ্ধ।',
    aimsTitle: 'আমাদের লক্ষ্য ও উদ্দেশ্য',
    aimsSubtitle: 'গ্রামীণ জনস্বাস্থ্য মিশনে আমাদের সাতটি মূল সাংগঠনিক লক্ষ্য',
    aims: [
      'গ্রামীণ ও প্রত্যন্ত এলাকার মানুষের মধ্যে স্বাস্থ্য সচেতনতা বৃদ্ধি করা।',
      'স্বাস্থ্যপরিসেবকদের জ্ঞান, দক্ষতা ও পেশাগত মানোন্নয়নে প্রশিক্ষণের ব্যবস্থা করা।',
      'সরকারি স্বাস্থ্যব্যবস্থা ও স্বাস্থ্য দপ্তরের সঙ্গে সমন্বয় রেখে কাজ করা।',
      'প্রাথমিক স্বাস্থ্য পরিষেবা সম্পর্কে সাধারণ মানুষকে সঠিক ধারণা প্রদান করা।',
      'রোগ প্রতিরোধ, পুষ্টি, পরিচ্ছন্নতা ও জনস্বাস্থ্য বিষয়ে সচেতনতা গড়ে তোলা।',
      'রোগীর মর্যাদা, গোপনীয়তা ও মানবিক অধিকারকে সর্বোচ্চ গুরুত্ব দেওয়া।',
      'প্রচলিত আইন ও সরকারি স্বাস্থ্যবিধি মেনে দায়িত্বশীল স্বাস্থ্যসেবা সংস্কৃতি গড়ে তোলা।',
    ],
    commitmentTitle: 'আমাদের অঙ্গীকার',
    commitmentParagraphs: [
      'আমরা মনে করি, স্বাস্থ্যসেবা শুধু একটি পেশা নয়, এটি মানবকল্যাণের এক মহান দায়িত্ব। তাই মানুষের প্রতি সহমর্মিতা, সততা, নিষ্ঠা ও দায়িত্বশীলতার সঙ্গে কাজ করাই আমাদের অঙ্গীকার।',
      'আমরা অপ্রশিক্ষিতভাবে চিকিৎসা প্রদানকে উৎসাহিত করি না। বরং যথাযথ প্রশিক্ষণ, জ্ঞানার্জন, আইনসম্মত পরিষেবা এবং প্রয়োজনে যোগ্য চিকিৎসকের কাছে রোগীকে পাঠানোর নীতিতে বিশ্বাসী।',
    ],
    visionTitle: 'আমাদের দর্শন, সমন্বিত স্বাস্থ্য ও স্বচ্ছ প্রশাসন',
    visionSubtitle: 'প্রতিরোধমূলক স্বাস্থ্যসেবা, নির্ভুল তথ্য, গোপনীয়তা সুরক্ষা এবং জবাবদিহিমূলক কাঠামো',
    visionPillars: [
      {
        title: 'প্রতিরোধমূলক ও সমন্বিত স্বাস্থ্য দর্শন',
        points: [
          'প্রতিরোধমূলক স্বাস্থ্যসেবা: রোগ নিরাময়ের চেয়ে রোগ প্রতিরোধ এবং স্বাস্থ্যকর জীবনযাপনের ওপর অধিক গুরুত্ব দেওয়া।',
          'সমন্বিত স্বাস্থ্য দৃষ্টিভঙ্গি: শারীরিক, মানসিক ও সামগ্রিক সুস্বাস্থ্য নিশ্চিত করতে প্রাচীন ভারতীয় পদ্ধতি (আয়ুর্বেদ ও যোগ) এবং আধুনিক বিজ্ঞানসম্মত সচেতনতার ইতিবাচক সমন্বয়।',
          'তৃণমূল পর্যায়ে সচেতনতা: আরোগ্য মিত্র ও স্বাস্থ্যপরিসেবক প্রশিক্ষণ, বিদ্যালয় স্বাস্থ্য কর্মসূচি এবং যোগ ও স্বাস্থ্য শিবিরের মাধ্যমে পরিবারকে স্বনির্ভর ও সচেতন করে তোলা।',
        ],
      },
      {
        title: 'দায়িত্বশীল তথ্য ও সেবার মান',
        points: [
          'সঠিক স্বাস্থ্য তথ্য: বিভ্রান্তিকর তথ্যের পরিবর্তে বিজ্ঞানসম্মত জীবনশৈলী, পুষ্টি ও প্রাথমিক চিকিৎসা সংক্রান্ত নির্ভুল তথ্য মানুষের কাছে পৌঁছে দেওয়া।',
          'প্রশিক্ষিত স্বাস্থ্যপরিসেবক: স্বেচ্ছাসেবক ও গ্রামীণ কর্মীদের যথাযথ প্রশিক্ষণ দিয়ে জরুরি ও প্রাথমিক সহায়তায় সক্ষম করে তোলা এবং সময়মতো রেফারেল নিশ্চিত করা।',
        ],
      },
      {
        title: 'গোপনীয়তা ও স্বচ্ছ প্রশাসনের অঙ্গীকার',
        points: [
          'ব্যক্তিগত তথ্যের সুরক্ষা: স্বাস্থ্য শিবির, প্রশিক্ষণ বা ডিজিটাল প্ল্যাটফর্মের মাধ্যমে সংগৃহীত রোগী ও অংশগ্রহণকারীদের ব্যক্তিগত ও স্বাস্থ্য তথ্যের গোপনীয়তা কঠোরভাবে রক্ষা করা।',
          'স্বচ্ছ ও জবাবদিহিমূলক প্রশাসন: স্বেচ্ছাসেবী ও পেশাদার কর্মীদের সমন্বয়ে সুশৃঙ্খল, নীতিবান ও স্বচ্ছ সাংগঠনিক কাঠামো বজায় রাখা।',
        ],
      },
    ],
    closingLine: 'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক – আসুন, সকলে মিলে একটি সচেতন, সুস্থ ও মানবিক সমাজ গড়ে তুলি।',
  },
  hi: {
    badge: 'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक परिचय',
    headline: 'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक',
    mottoHeadline: 'स्वस्थ व्यक्ति, स्वस्थ समाज',
    mottoSub: 'मानव सेवा ही हमारा संकल्प है',
    values: ['स्वास्थ्य जागरूकता', 'प्रशिक्षण', 'मानवता', 'जनकल्याण'],
    intro:
      'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक एक जनकल्याणकारी स्वास्थ्य सेवा संगठन है। समाज के वंचित, ग्रामीण और दूरदराज़ क्षेत्रों के लोगों तक प्राथमिक स्वास्थ्य सेवा के प्रति जागरूकता पहुँचाना और स्वास्थ्य सेवाओं को सुदृढ़ करना हमारा मुख्य उद्देश्य है।',
    belief:
      'हमारा मानना है कि स्वस्थ समाज के निर्माण की पहली शर्त जागरूकता, सही स्वास्थ्य ज्ञान और मानवीय सेवा है। इसी उद्देश्य से हम ग्रामीण स्वास्थ्य परिसेवकों के ज्ञान और कौशल को बढ़ाने के लिए प्रशिक्षण, स्वास्थ्य जागरूकता शिविर और जनकल्याणकारी कार्यक्रम संचालित करने के लिए प्रतिबद्ध हैं।',
    aimsTitle: 'हमारे लक्ष्य एवं उद्देश्य',
    aimsSubtitle: 'ग्रामीण जनस्वास्थ्य मिशन का मार्गदर्शन करने वाले सात प्रमुख संगठनात्मक उद्देश्य',
    aims: [
      'ग्रामीण और दूरदराज़ क्षेत्रों के लोगों में स्वास्थ्य जागरूकता बढ़ाना।',
      'स्वास्थ्य परिसेवकों के ज्ञान, कौशल और नैतिक मानकों को बढ़ाने के लिए प्रशिक्षण की व्यवस्था करना।',
      'सरकारी स्वास्थ्य प्रणाली और स्वास्थ्य विभाग के साथ समन्वय में कार्य करना।',
      'आम नागरिकों को प्राथमिक स्वास्थ्य सेवाओं की सही समझ प्रदान करना।',
      'रोग रोकथाम, पोषण, स्वच्छता और जनस्वास्थ्य के प्रति जागरूकता पैदा करना।',
      'रोगी की गरिमा, गोपनीयता और मानवाधिकारों को सर्वोच्च प्राथमिकता देना।',
      'प्रचलित कानूनों और सरकारी स्वास्थ्य नियमों का पालन करते हुए जिम्मेदार स्वास्थ्य सेवा संस्कृति विकसित करना।',
    ],
    commitmentTitle: 'हमारी प्रतिबद्धता',
    commitmentParagraphs: [
      'हम मानते हैं कि स्वास्थ्य सेवा केवल एक पेशा नहीं है, बल्कि मानव कल्याण का एक महान दायित्व है। इसलिए सहानुभूति, ईमानदारी, निष्ठा और उत्तरदायित्व के साथ कार्य करना हमारी प्रतिबद्धता है।',
      'हम अप्रशिक्षित रूप से चिकित्सा करने को प्रोत्साहित नहीं करते। बल्कि उचित प्रशिक्षण, निरंतर ज्ञानार्जन, विधि-सम्मत सेवा और आवश्यकता पड़ने पर रोगी को पंजीकृत एवं योग्य चिकित्सक के पास रेफर करने के सिद्धांत में विश्वास रखते हैं।',
    ],
    visionTitle: 'हमारा दृष्टिकोण, समग्र स्वास्थ्य और पारदर्शी प्रशासन',
    visionSubtitle: 'निवारक स्वास्थ्य देखभाल, प्रमाणित जानकारी, डेटा गोपनीयता और जवाबदेह प्रशासन',
    visionPillars: [
      {
        title: 'निवारक एवं समन्वित स्वास्थ्य दृष्टि',
        points: [
          'निवारक स्वास्थ्य सेवा: रोग उपचार के साथ-साथ रोग की रोकथाम और स्वस्थ जीवनशैली पर विशेष बल देना।',
          'समन्वित स्वास्थ्य दृष्टिकोण: शारीरिक, मानसिक और समग्र स्वास्थ्य के लिए पारंपरिक भारतीय पद्धतियों (आयुर्वेद एवं योग) तथा आधुनिक वैज्ञानिक जागरूकता के सकारात्मक पक्षों का समन्वय।',
          'जमीनी स्तर पर जागरूकता: आरोग्य मित्र / स्वास्थ्य परिसेवक प्रशिक्षण, विद्यालय स्वास्थ्य कार्यक्रम तथा योग एवं जागरूकता शिविरों के माध्यम से परिवारों को आत्मनिर्भर बनाना।',
        ],
      },
      {
        title: 'जिम्मेदार जानकारी एवं सेवा मानक',
        points: [
          'सही स्वास्थ्य जानकारी: भ्रामक दावों के बजाय वैज्ञानिक और प्रमाणित जीवनशैली, पोषण तथा प्राथमिक सहायता संबंधी सटीक जानकारी पहुँचाना।',
          'प्रशिक्षित स्वास्थ्य परिसेवक: स्वयंसेवकों और ग्रामीण स्वास्थ्य कर्मियों को उचित प्रशिक्षण देकर आपातकालीन एवं प्राथमिक सहायता में सक्षम बनाना।',
        ],
      },
      {
        title: 'गोपनीयता एवं पारदर्शी प्रशासन का संकल्प',
        points: [
          'व्यक्तिगत डेटा सुरक्षा: स्वास्थ्य शिविरों, प्रशिक्षण या डिजिटल पोर्टल के माध्यम से एकत्र रोगियों और प्रतिभागियों के व्यक्तिगत व स्वास्थ्य डेटा की गोपनीयता की कठोर रक्षा करना।',
          'पारदर्शी व जवाबदेह प्रशासन: स्वयंसेवकों और पेशेवर कार्यकर्ताओं के समन्वय से एक अनुशासित, नैतिक और पारदर्शी संगठनात्मक ढाँचा बनाए रखना।',
        ],
      },
    ],
    closingLine: 'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक — आइए, मिलकर एक जागरूक, स्वस्थ और मानवीय समाज का निर्माण करें।',
  },
};

export const oathContent = {
  en: {
    kicker: 'Our Ethical Pledge',
    title: 'Our Oath: Pledge of Humanity, Ethics & Public Service',
    lead: 'We solemnly swear to uphold transparency, clinical humility, patient dignity, and selfless public service in every step of our community work:',
    points: [
      'We will never use the title "Doctor" ("Dr.") before our names, nor use the designation "Trained Rural Physician" after our names. We will always remain transparent and honest about our qualifications and identity.',
      'Treating without knowing, understanding, or going beyond the limits of our knowledge and training is wrong — we will always abide by this ethical truth.',
      'When selecting or advising on essential medicines within our permitted scope, we will properly follow the National List of Essential Medicines (NLEM) and adhere to applicable medical guidelines.',
      'While providing healthcare support, we will never behave in any manner that hurts a patient’s dignity, respect, or self-esteem.',
      'Considering the financial and social condition of the patient, we will strive to facilitate appropriate healthcare access within their means.',
      'In the relationship between patient and healthcare service provider, we will always act selflessly, with humanity, prioritizing the patient’s best interest above all.',
      'We will never ignore any complaint from patients. Even if patients mistakenly blame us, we will harbor no hostility toward them; instead, we will accept every complaint as a warning signal to improve our service quality.',
      'If we make any mistake in our work, we will immediately acknowledge it, take necessary corrective steps, and make every effort to ensure the same mistake is never repeated.',
      'We will hold fast to these ethical ideals and principles firmly in every step of our lives.',
      'We adopt the ideals of the great humanitarian physician Dr. Norman Bethune as the guiding light of our path. Dr. Norman Bethune is to us the embodiment of humanity, self-sacrifice, and selfless public service, whose ideals will inspire us forever.',
    ],
    closingBelief:
      'We believe that healthcare is not a commodity; healthcare is a human right. Medical service must be used for human welfare, not as an instrument for profit.',
    closingAction:
      'By strengthening our knowledge, skills, and human values, we will stand beside the people of society. We will strictly respect the limits of our training and qualifications and refer patients to registered and qualified doctors whenever required.',
    pledgeTitle: 'Our Sole Pledge',
    pledgeLines: [
      'We will stand beside people; we will serve humanity.',
      'Healthcare is not a commodity; healthcare is a human right.',
    ],
    pledgeFooter:
      'Guided by these ideals, we will conduct every activity of our organization and dedicate ourselves to building a humane, responsible, and ethical society.',
    signatoryLabel: 'Oath Taker',
    signatoryName: 'Arogya Bharti Grameen Swasthya Parisheba',
  },
  bn: {
    kicker: 'আমাদের নৈতিক অঙ্গীকার',
    title: 'আমাদের শপথ — মানবিকতা, নৈতিকতা ও জনসেবার অঙ্গীকার',
    lead: 'আমরা শপথ করছি—',
    points: [
      'আমাদের নামের আগে কখনোই ‘ডাক্তার’ শব্দ ব্যবহার করব না এবং নামের শেষে ‘প্রশিক্ষিত গ্রামীণ চিকিৎসক’ পরিচয় ব্যবহার করব না। নিজেদের যোগ্যতা ও পরিচয় সম্পর্কে সর্বদা স্বচ্ছ ও সৎ থাকব।',
      'না জেনে, না বুঝে এবং নিজের জ্ঞান ও প্রশিক্ষণের সীমার বাইরে গিয়ে চিকিৎসা করা অন্যায়—এই নৈতিক সত্যকে আমরা সর্বদা মেনে চলব।',
      'ওষুধ নির্বাচনের ক্ষেত্রে জাতীয় অত্যাবশ্যকীয় ওষুধের তালিকা (National List of Essential Medicines) যথাযথভাবে অনুসরণ করব এবং প্রযোজ্য চিকিৎসা নির্দেশিকা মেনে চলব।',
      'চিকিৎসা পরিষেবা দেওয়ার সময় কোনোভাবেই রোগীর মর্যাদা, সম্মান ও আত্মসম্মানে আঘাত লাগে, এমন আচরণ করব না।',
      'রোগীর আর্থিক ও সামাজিক অবস্থা বিবেচনা করে তাঁর সামর্থ্যের মধ্যে উপযুক্ত চিকিৎসা পরিষেবা পাওয়ার পথ সুগম করার চেষ্টা করব।',
      'রোগী ও চিকিৎসা পরিষেবা প্রদানকারীর সম্পর্কের ক্ষেত্রে আমরা সর্বদা নিঃস্বার্থভাবে, মানবিকতার সঙ্গে এবং রোগীর স্বার্থকে সর্বোচ্চ গুরুত্ব দিয়ে কাজ করব।',
      'রোগীদের কোনো অভিযোগকেই অবহেলা করব না। রোগীরা ভুলবশত আমাদের দোষারোপ করলেও তাঁদের প্রতি বিরূপ মনোভাব পোষণ করব না। বরং প্রতিটি অভিযোগকে নিজেদের কাজের মান উন্নত করার সতর্কবার্তা হিসেবে গ্রহণ করব।',
      'আমাদের কাজে কোনো ভুল হলে তাৎক্ষণিকভাবে ভুল স্বীকার করব, প্রয়োজনীয় সংশোধনমূলক ব্যবস্থা গ্রহণ করব এবং ভবিষ্যতে যাতে একই ভুলের পুনরাবৃত্তি না হয়, তার জন্য সর্বাত্মক চেষ্টা চালিয়ে যাব।',
      'এই নৈতিক আদর্শ ও নীতিমালাকে আমরা আমাদের জীবনের প্রতিটি পদক্ষেপে এবং দশ আঙুলে আঁকড়ে ধরে রাখব।',
      'আমরা মহান মানবতাবাদী চিকিৎসক ডা. নরম্যান বেথুনের আদর্শকে আমাদের চলার পথের দিশারি হিসেবে গ্রহণ করছি। ডা. নরম্যান বেথুন আমাদের কাছে মানবতা, আত্মত্যাগ ও নিঃস্বার্থ জনসেবার মূর্ত প্রতীক। তাঁর জীবনাদর্শ আমাদের চিরকাল অনুপ্রাণিত করবে।',
    ],
    closingBelief:
      'আমরা বিশ্বাস করি, চিকিৎসা কোনো পণ্য নয়, চিকিৎসা মানুষের অধিকার। চিকিৎসা পরিষেবা মানুষের কল্যাণে ব্যবহৃত হওয়া উচিত, মুনাফা অর্জনের হাতিয়ার হিসেবে নয়।',
    closingAction:
      'আমরা নিজেদের জ্ঞান, দক্ষতা ও মানবিক মূল্যবোধকে উন্নত করার মাধ্যমে সমাজের মানুষের পাশে দাঁড়াব। নিজেদের প্রশিক্ষণ ও যোগ্যতার সীমা মেনে চলব এবং প্রয়োজন অনুযায়ী রোগীদের নিবন্ধিত ও যোগ্য চিকিৎসকের কাছে পাঠাব।',
    pledgeTitle: 'আমাদের একটাই অঙ্গীকার',
    pledgeLines: [
      'মানুষের পাশে থাকব, মানবতার সেবা করব।',
      'চিকিৎসা পণ্য নয়, চিকিৎসা মানুষের অধিকার।',
    ],
    pledgeFooter:
      'এই আদর্শকে সামনে রেখেই আমরা আমাদের সংগঠনের প্রতিটি কাজ পরিচালনা করব এবং মানবিক, দায়িত্বশীল ও নৈতিক সমাজ গঠনে নিজেদের নিয়োজিত রাখব।',
    signatoryLabel: 'শপথ গ্রহণকারী',
    signatoryName: 'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক',
  },
  hi: {
    kicker: 'हमारी नैतिक शपथ',
    title: 'हमारी शपथ — मानवता, नैतिकता एवं जनसेवा का संकल्प',
    lead: 'हम शपथ लेते हैं—',
    points: [
      'हम अपने नाम के पहले कभी भी "डॉक्टर" शब्द का उपयोग नहीं करेंगे और नाम के बाद "प्रशिक्षित ग्रामीण चिकित्सक" की उपाधि नहीं लिखेंगे। हम अपनी योग्यता और पहचान के प्रति सदैव पारदर्शी और ईमानदार रहेंगे।',
      'बिना जाने, बिना समझे तथा अपने ज्ञान और प्रशिक्षण की सीमा से बाहर जाकर उपचार करना अनैतिक है—इस सत्य का हम सदैव पालन करेंगे।',
      'अनुमत दायरे में औषधियों के चयन में हम राष्ट्रीय अत्यावश्यक औषधि सूची (NLEM) का समुचित पालन करेंगे और लागू चिकित्सा दिशानिर्देशों का सम्मान करेंगे।',
      'स्वास्थ्य सेवा प्रदान करते समय हम कभी भी ऐसा व्यवहार नहीं करेंगे जिससे रोगी की गरिमा, सम्मान या आत्मसम्मान को ठेस पहुँचे।',
      'रोगी की आर्थिक और सामाजिक स्थिति को ध्यान में रखते हुए हम उसकी क्षमता के भीतर उचित स्वास्थ्य सेवा तक पहुँच सुगम बनाने का प्रयास करेंगे।',
      'रोगी और स्वास्थ्य सेवा प्रदाता के संबंध में हम सदैव निस्वार्थ भाव से, मानवता के साथ और रोगी के हित को सर्वोच्च प्राथमिकता देते हुए कार्य करेंगे।',
      'हम रोगियों की किसी भी शिकायत की अनदेखी नहीं करेंगे। यदि रोगी भूलवश हमें दोष भी दें, तो उनके प्रति कटु भावना नहीं रखेंगे; बल्कि हर शिकायत को अपने कार्य की गुणवत्ता सुधारने की चेतावनी के रूप में स्वीकार करेंगे।',
      'यदि हमारे कार्य में कोई त्रुटि हो जाए, तो हम तुरंत उसे स्वीकार करेंगे, आवश्यक सुधारात्मक कदम उठाएँगे और भविष्य में वैसी गलती न दोहराई जाए इसका पूरा प्रयास करेंगे।',
      'हम इन नैतिक आदर्शों और सिद्धांतों को अपने जीवन के प्रत्येक कदम पर दृढ़ता से थामे रखेंगे।',
      'हम महान मानवतावादी चिकित्सक डॉ. नॉर्मन बेथ्यून के आदर्शों को अपने पथ का मार्गदर्शक मानते हैं। डॉ. नॉर्मन बेथ्यून हमारे लिए मानवता, आत्मत्याग और निस्वार्थ जनसेवा के जीवंत प्रतीक हैं, जिनके आदर्श हमें सदैव प्रेरित करेंगे।',
    ],
    closingBelief:
      'हमारा विश्वास है कि चिकित्सा कोई व्यापारिक वस्तु नहीं है; स्वास्थ्य सेवा मनुष्य का अधिकार है। चिकित्सा सेवा का उपयोग मानव कल्याण के लिए होना चाहिए, मुनाफाखोरी के साधन के रूप में नहीं।',
    closingAction:
      'हम अपने ज्ञान, कौशल और मानवीय मूल्यों को विकसित करते हुए समाज के लोगों के साथ खड़े रहेंगे। हम अपने प्रशिक्षण और योग्यता की सीमाओं का पालन करेंगे तथा आवश्यकता पड़ने पर रोगियों को पंजीकृत एवं योग्य चिकित्सकों के पास रेफर करेंगे।',
    pledgeTitle: 'हमारा एकमात्र संकल्प',
    pledgeLines: [
      'लोगों के साथ खड़े रहेंगे, मानवता की सेवा करेंगे।',
      'चिकित्सा व्यापार नहीं, मनुष्य का अधिकार है।',
    ],
    pledgeFooter:
      'इन्हीं आदर्शों को सामने रखकर हम अपने संगठन के प्रत्येक कार्य का संचालन करेंगे और एक मानवीय, जिम्मेदार एवं नैतिक समाज के निर्माण के लिए समर्पित रहेंगे।',
    signatoryLabel: 'शपथ ग्रहणकर्ता',
    signatoryName: 'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक',
  },
};

export const bethuneContent = {
  en: {
    kicker: 'Our Guiding Ideal',
    title: 'Dr. Henry Norman Bethune (1890–1939)',
    subtitle: 'Thoracic Surgeon, Medical Innovator & Humanitarian Champion of Universal Healthcare',
    intro:
      'Born on March 4, 1890, in Gravenhurst, Ontario, Canada, Dr. Henry Norman Bethune was a renowned Canadian thoracic surgeon, medical innovator, and humanitarian social worker. He is remembered worldwide for pioneering emergency battlefield care and championing universal healthcare as a human right.',
    sections: [
      {
        heading: 'Medical Contributions & Innovations',
        items: [
          {
            label: 'Surgery & Medical Instruments',
            text: 'Dr. Bethune earned his medical degree from the University of Toronto. After personally contracting and recovering from tuberculosis, he specialized in thoracic surgery and invented several surgical instruments—most notably the Bethune Rib Shears.',
          },
          {
            label: 'Advocacy for Universal Healthcare',
            text: 'During the 1930s Great Depression in Canada, he treated poor and unemployed citizens free of charge and campaigned vigorously for publicly funded universal medical care, helping lay the groundwork for Canada’s universal healthcare system.',
          },
        ],
      },
      {
        heading: 'Humanitarian Service in War Zones',
        items: [
          {
            label: 'Spanish Civil War (1936–1937)',
            text: 'Standing with anti-fascist Republican forces in Spain, Dr. Bethune established the world’s first Mobile Blood Transfusion Service, delivering life-saving blood directly to wounded soldiers on the frontlines.',
          },
          {
            label: 'Second Sino-Japanese War (1938–1939)',
            text: 'In 1938, he traveled to China and joined the Eighth Route Army led by Mao Zedong. He established mobile hospitals near combat zones, trained doctors and nurses, and repeatedly donated his own blood to save wounded soldiers.',
          },
        ],
      },
    ],
    legacyTitle: 'Sacrifice & Enduring Legacy',
    legacyText:
      'In October 1939, while operating on an injured Chinese soldier, Dr. Bethune accidentally cut his finger. Resulting septicemia claimed his life on November 12, 1939, at the age of 49 in Hebei Province, China. Revered in China as "Bai Qiu-en", his selfless sacrifice was immortalized in Mao Zedong’s celebrated essay "In Memory of Norman Bethune" and the acclaimed biography "The Scalpel, the Sword".',
  },
  bn: {
    kicker: 'আমাদের চলার পথের দিশারি',
    title: 'ডক্টর হেনরি নরম্যান বেথুন (১৮৯০–১৯৩৯)',
    subtitle: 'প্রখ্যাত কানাডীয় বক্ষব্যাধি সার্জন, চিকিৎসা বিজ্ঞানের উদ্ভাবক ও মানবতাবাদী সমাজকর্মী',
    intro:
      '১৮৯০ সালের ৪ঠা মার্চ কানাডার অন্টারিওর গ্রেভেনহার্স্টে জন্মগ্রহণকারী ডক্টর হেনরি নরম্যান বেথুন ছিলেন একজন প্রখ্যাত কানাডীয় বক্ষব্যাধি সার্জন (Thoracic Surgeon), চিকিৎসা বিজ্ঞানের উদ্ভাবক এবং মানবতাবাদী সমাজকর্মী। যুদ্ধক্ষেত্রে জরুরি চিকিৎসা সেবা ও সর্বজনীন স্বাস্থ্যসেবার আন্দোলনের জন্য তিনি বিশ্বব্যাপী পরিচিত।',
    sections: [
      {
        heading: 'চিকিৎসা ক্ষেত্রে অবদান ও উদ্ভাবন',
        items: [
          {
            label: 'শল্যচিকিৎসা ও যন্ত্রপাতি',
            text: 'তিনি টরন্টো বিশ্ববিদ্যালয় থেকে চিকিৎসাবিদ্যায় ডিগ্রি অর্জন করেন। নিজে যক্ষ্মা (Tuberculosis) রোগে আক্রান্ত হয়ে সুস্থ হওয়ার পর তিনি বক্ষব্যাধি সার্জারিতে বিশেষ দক্ষতা অর্জন করেন এবং অস্ত্রোপচারের জন্য বেশ কিছু নতুন যন্ত্রপাতি (যেমন—Bethune Rib Shears) উদ্ভাবন করেন।',
          },
          {
            label: 'সর্বজনীন স্বাস্থ্যসেবার দাবি',
            text: '১৯৩০-এর দশকে কানাডায় অর্থনৈতিক মন্দার সময় তিনি দরিদ্র ও বেকার মানুষদের বিনামূল্যে চিকিৎসা দিতেন। তিনি সবার জন্য সরকারি উদ্যোগে বিনামূল্যে চিকিৎসা ব্যবস্থার জোরালো দাবি তোলেন, যা পরবর্তীতে কানাডার সর্বজনীন স্বাস্থ্যসেবা ব্যবস্থার ভিত্তি তৈরিতে ভূমিকা রাখে।',
          },
        ],
      },
      {
        heading: 'যুদ্ধক্ষেত্রে মানবিক ভূমিকা',
        items: [
          {
            label: 'স্প্যানিশ গৃহযুদ্ধ (১৯৩৬–১৯৩৭)',
            text: 'ফ্যাসিবাদবিরোধী রিপাবলিকান বাহিনীর পাশে দাঁড়াতে তিনি স্পেনে যান। সেখানে তিনি বিশ্বের প্রথম ভ্রাম্যমাণ রক্ত সঞ্চালন ইউনিট (Mobile Blood Transfusion Service) গড়ে তোলেন, যা সরাসরি যুদ্ধক্ষেত্রে আহত সৈনিকদের রক্ত দিয়ে অসংখ্য প্রাণ বাঁচিয়েছিল।',
          },
          {
            label: 'দ্বিতীয় চীন-জাপান যুদ্ধ (১৯৩৮–১৯৩৯)',
            text: '১৯৩৮ সালে তিনি চীনে যান এবং মাও সে তুংয়ের নেতৃত্বাধীন অষ্টম রুট আর্মির (Eighth Route Army) সাথে যুক্ত হন। সেখানে তিনি যুদ্ধক্ষেত্রের কাছে ভ্রাম্যমাণ হাসপাতাল তৈরি করেন, চিকিৎসক ও নার্সদের প্রশিক্ষণ দেন এবং বহুবার নিজের শরীর থেকে রক্ত দিয়ে আহত সৈনিকদের জীবন রক্ষা করেন।',
          },
        ],
      },
    ],
    legacyTitle: 'মৃত্যু ও উত্তরাধিকার',
    legacyText:
      '১৯৩৯ সালের অক্টোবর মাসে এক আহত চীনা সৈনিকের অস্ত্রোপচার করার সময় দুর্ঘটনাবশত ডক্টর বেথুনের আঙুল কেটে যায়। জীবাণু সংক্রমণের ফলে রক্তে বিষক্রিয়া (Septicemia) দেখা দেয় এবং ১৯৩৯ সালের ১২ই নভেম্বর মাত্র ৪৯ বছর বয়সে চীনের হেবেই প্রদেশে তিনি মৃত্যুবরণ করেন। চীনে তিনি ‘বাই চিউ-এন’ (Bai Qiu-en) নামে অত্যন্ত শ্রদ্ধার সাথে স্মরণীয় হয়ে আছেন। মাও সে তুং তাঁর নিঃস্বার্থ আত্মত্যাগের প্রশংসা করে "ইন মেমোরি অফ নরম্যান বেথুন" প্রবন্ধটি রচনা করেছিলেন এবং তাঁর জীবনী অবলম্বনে রচিত "দ্য স্ক্যাল্পেল, দ্য সোর্ড" (The Scalpel, the Sword) বিশ্বজুড়ে সমাদৃত।',
  },
  hi: {
    kicker: 'हमारे पथप्रदर्शक आदर्श',
    title: 'डॉ. हेनरी नॉर्मन बेथ्यून (1890–1939)',
    subtitle: 'विख्यात कनाडाई वक्ष-शल्य चिकित्सक (Thoracic Surgeon), चिकित्सा नवप्रवर्तक एवं मानवतावादी समाजसेवी',
    intro:
      '4 मार्च 1890 को कनाडा के ओंटारियो स्थित ग्रेवेनहर्स्ट में जन्मे डॉ. हेनरी नॉर्मन बेथ्यून एक प्रसिद्ध कनाडाई थोरैसिक सर्जन, चिकित्सा विज्ञान के नवप्रवर्तक और मानवतावादी समाजसेवी थे। युद्धक्षेत्र में आपातकालीन चिकित्सा सहायता और सार्वभौमिक स्वास्थ्य सेवा आंदोलन के लिए वे विश्व भर में विख्यात हैं।',
    sections: [
      {
        heading: 'चिकित्सा क्षेत्र में योगदान एवं नवाचार',
        items: [
          {
            label: 'शल्यचिकित्सा एवं उपकरण',
            text: 'उन्होंने टोरंटो विश्वविद्यालय से चिकित्सा की डिग्री प्राप्त की। स्वयं तपेदिक (Tuberculosis) से उबरने के बाद उन्होंने वक्ष-शल्य चिकित्सा में विशेषज्ञता हासिल की और Bethune Rib Shears सहित कई महत्वपूर्ण शल्य उपकरणों का आविष्कार किया।',
          },
          {
            label: 'सार्वभौमिक स्वास्थ्य सेवा की वकालत',
            text: '1930 के दशक की आर्थिक मंदी के दौरान कनाडा में उन्होंने गरीबों और बेरोजगारों का निःशुल्क उपचार किया तथा सभी के लिए सरकारी पहल से निःशुल्क सार्वभौमिक स्वास्थ्य सेवा की जोरदार माँग उठाई, जिसने कनाडा की सार्वभौमिक स्वास्थ्य प्रणाली की नींव रखी।',
          },
        ],
      },
      {
        heading: 'युद्धक्षेत्र में मानवीय भूमिका',
        items: [
          {
            label: 'स्पेनिश गृहयुद्ध (1936–1937)',
            text: 'फासीवाद-विरोधी रिपब्लिकन बलों के समर्थन में वे स्पेन गए, जहाँ उन्होंने विश्व की पहली मोबाइल ब्लड ट्रांसफ्यूजन सेवा (Mobile Blood Transfusion Service) स्थापित की और युद्धक्षेत्र में घायल सैनिकों के प्राण बचाए।',
          },
          {
            label: 'द्वितीय चीन-जापान युद्ध (1938–1939)',
            text: '1938 में वे चीन गए और एट्थ रूट आर्मी (Eighth Route Army) से जुड़े। उन्होंने मोर्चे के पास मोबाइल अस्पताल बनाए, डॉक्टरों व नर्सों को प्रशिक्षित किया और अनेक बार स्वयं रक्तदान कर घायल सैनिकों की जान बचाई।',
          },
        ],
      },
    ],
    legacyTitle: 'बलिदान एवं अमर विरासत',
    legacyText:
      'अक्टूबर 1939 में एक घायल चीनी सैनिक का ऑपरेशन करते समय दुर्घटनावश उनकी उँगली कट गई। संक्रमण से सेप्टीसीमिया होने के कारण 12 नवंबर 1939 को मात्र 49 वर्ष की आयु में चीन के हेबेई प्रांत में उनका निधन हो गया। चीन में उन्हें "बाई चिउ-एन" के रूप में अत्यंत सम्मान से याद किया जाता है। माओ त्से-तुंग ने उनके निस्वार्थ त्याग पर प्रसिद्ध निबंध "इन मेमोरी ऑफ नॉर्मन बेथ्यून" लिखा और उनकी जीवनी "द स्कैल्पेल, द स्वॉर्ड" (The Scalpel, the Sword) विश्व भर में सम्मानित है।',
  },
};

export const perspectivesContent = {
  en: {
    kicker: 'Global & National Framework',
    title: 'WHO & IMA Perspectives on Rural Healthcare Workers',
    subtitle:
      'Understanding both the global need for trained grassroots health support and India’s strict statutory boundaries for patient safety',
    who: {
      badge: 'World Health Organization (WHO)',
      title: 'Rural Practitioners & Community Health Workers in Universal Health Coverage',
      summary:
        'WHO views trained rural health workers as a foundational pillar of Universal Health Coverage (UHC). Nearly half of the global population lives in rural or remote areas with far fewer doctors than urban centers—making community health workers essential for primary awareness and timely referral.',
      points: [
        {
          title: 'Frontline Defenders of Primary Care',
          desc: 'Often the first point of contact in villages, helping with initial health orientation, basic care guidance, emergency stabilization, and timely referral to larger hospitals.',
        },
        {
          title: 'Multi-Skilled Community Support',
          desc: 'Working in resource-limited settings across common fevers, seasonal illnesses, maternal and child health awareness, and primary guidance on communicable and non-communicable diseases.',
        },
        {
          title: 'Architects of Public Health & Prevention',
          desc: 'Supporting immunization outreach, reducing maternal and infant mortality, and promoting sanitation, clean water, and nutrition awareness.',
        },
        {
          title: 'Pillars of Social & Cultural Trust',
          desc: 'Deeply connected to local language, culture, and daily life, offering emotional reassurance and community trust vital to recovery and timely care-seeking.',
        },
        {
          title: 'Training & Structured Integration',
          desc: 'WHO urges governments not to neglect rural health workers, but to strengthen their training, clear role boundaries, equipment, and integration within formal health systems.',
        },
      ],
    },
    ima: {
      badge: 'Indian Medical Association (IMA)',
      title: 'Statutory Boundaries, Patient Safety & Anti-Quackery Position',
      summary:
        'The Indian Medical Association (IMA)—representing modern scientific medicine (MBBS/registered physicians)—maintains a strict legal and safety stance against unauthorized allopathic practice, emphasizing patient safety and transparent qualifications.',
      points: [
        {
          title: 'Legal & Professional Standing',
          desc: 'Under Indian law and IMA guidelines, practicing modern allopathic medicine or prescribing scheduled allopathic drugs requires an MBBS degree and State Medical Council registration.',
        },
        {
          title: 'Preventing Misdiagnosis & Delay',
          desc: 'IMA cautions that clinical diagnosis without formal medical education and supervised clinical training risks misdiagnosis, delayed emergency referrals, and serious complications.',
        },
        {
          title: 'Curbing Medicine Misuse & AMR',
          desc: 'IMA highlights serious public-health harm from unscientific use of high-dose antibiotics, steroids, and painkillers, which drives antimicrobial resistance (AMR).',
        },
        {
          title: 'No Unauthorized "Doctor" Title',
          desc: 'IMA opposes granting the title "Doctor" or equivalent clinical licenses through short-term courses, insisting patient safety and clinical standards must never be diluted.',
        },
        {
          title: 'Strengthening PHCs & Clear Scope',
          desc: 'IMA advocates strengthening government Primary Health Centres (PHCs) with qualified MBBS doctors and infrastructure, keeping health workers strictly within lawful awareness, first-aid, and referral roles.',
        },
      ],
    },
    bridgeTitle: 'How Arogya Bharti Grameen Swasthya Parisheba Harmonizes Both',
    bridgeText:
      'Our 10-Point Ethical Oath directly bridges WHO’s grassroots public-health mission with IMA’s statutory patient-safety standards: our members strictly refrain from using the "Dr." title or practicing beyond their training, follow essential health & NLEM awareness guidelines, uphold patient dignity, and prioritize prompt referral to registered MBBS and specialist physicians.',
  },
  bn: {
    kicker: 'বৈশ্বিক ও জাতীয় দৃষ্টিভঙ্গি',
    title: 'গ্রামীণ স্বাস্থ্যকর্মী বিষয়ে WHO ও IMA-এর দৃষ্টিভঙ্গি',
    subtitle:
      'তৃণমূল স্তরে স্বাস্থ্য সচেতনতার বৈশ্বিক প্রয়োজনীয়তা এবং রোগীর নিরাপত্তায় দেশের প্রচলিত আইনি সীমারেখার সমন্বয়',
    who: {
      badge: 'বিশ্ব স্বাস্থ্য সংস্থা (WHO)',
      title: 'সর্বজনীন স্বাস্থ্য সুরক্ষায় (UHC) গ্রামীণ স্বাস্থ্যকর্মীদের ভূমিকা',
      summary:
        'WHO মনে করে, বিশ্বের প্রায় অর্ধেক মানুষ গ্রাম বা দুর্গম অঞ্চলে বসবাস করেন, যেখানে শহরের তুলনায় চিকিৎসকের সংখ্যা অনেক কম। তাই সর্বজনীন স্বাস্থ্য সুরক্ষা (Universal Health Coverage) নিশ্চিত করতে প্রশিক্ষিত গ্রামীণ স্বাস্থ্যকর্মীরা প্রথম সারির গুরুত্বপূর্ণ ভিত্তি।',
      points: [
        {
          title: 'প্রাথমিক স্বাস্থ্যসেবার প্রথম সারির যোদ্ধা',
          desc: 'গ্রামের সাধারণ মানুষ অসুস্থ হলে সবার আগে তাঁদের কাছেই যান। প্রাথমিক রোগ-সচেতনতা, জরুরি অবস্থায় স্থিতিশীল রাখা এবং বড় হাসপাতালে পাঠানোর (Referral) ক্ষেত্রে তাঁরা সেতুবন্ধন হিসেবে কাজ করেন।',
        },
        {
          title: 'বহুমুখী দক্ষতাসম্পন্ন জনস্বাস্থ্য সহায়ক',
          desc: 'সীমিত সরঞ্জামের মধ্যেও সাধারণ জ্বর-সর্দি, প্রসূতি ও শিশু স্বাস্থ্য সচেতনতা এবং সংক্রামক ও অসংক্রামক রোগ প্রতিরোধে প্রাথমিক নির্দেশনা প্রদানে তাঁরা ভূমিকা রাখেন।',
        },
        {
          title: 'জনস্বাস্থ্য ও সচেতনতার কারিগর',
          desc: 'টিকাদান কর্মসূচি সফল করা, মাতৃ ও শিশু মৃত্যুর হার কমানো এবং পরিষ্কার-পরিচ্ছন্নতা ও পুষ্টি বিষয়ে গ্রামীণ জনগোষ্ঠীকে সচেতন করার ক্ষেত্রে WHO তাঁদের ভূমিকা গুরুত্বপূর্ণ মনে করে।',
        },
        {
          title: 'সামাজিক ও সাংস্কৃতিক আস্থার প্রতীক',
          desc: 'স্থানীয় মানুষের ভাষা, সংস্কৃতি ও জীবনযাত্রার সাথে গভীরভাবে যুক্ত থাকায় রোগীরা তাঁদের ওপর মানসিক আস্থা ও ভরসা রাখতে পারেন।',
        },
        {
          title: 'প্রশিক্ষণ ও সুশৃঙ্খল সমন্বয়ের গুরুত্ব',
          desc: 'উন্নয়নশীল দেশে চিকিৎসকের ঘাটতি পূরণে স্থানীয় স্বাস্থ্যকর্মীদের অবহেলা না করে সঠিক প্রশিক্ষণ, সরঞ্জাম ও সুস্পষ্ট কাঠামোর মাধ্যমে মূল স্বাস্থ্যব্যবস্থার সাথে যুক্ত করার ওপর WHO গুরুত্বারোপ করে।',
        },
      ],
    },
    ima: {
      badge: 'ইন্ডিয়ান মেডিক্যাল অ্যাসোসিয়েশন (IMA)',
      title: 'আইনি সীমারেখা, রোগীর নিরাপত্তা ও অ্যান্টি-কোয়াকেরি অবস্থান',
      summary:
        'আধুনিক চিকিৎসা বিজ্ঞানের প্রতিনিধিত্বকারী সংগঠন হিসেবে IMA প্রথাগত মেডিকেল ডিগ্রিবিহীন ব্যক্তিদের অ্যালোপ্যাথিক চিকিৎসা অনুশীলনের বিরোধিতা করে এবং রোগীর নিরাপত্তা ও স্বচ্ছ যোগ্যতার ওপর কঠোর গুরুত্ব দেয়।',
      points: [
        {
          title: 'আইনি ও পেশাগত অবস্থান',
          desc: 'দেশের প্রচলিত আইন ও IMA-র মতে, স্টেট মেডিকেল কাউন্সিলের নিবন্ধন এবং MBBS ডিগ্রি ছাড়া কেউ আধুনিক চিকিৎসা বা অ্যালোপ্যাথিক ওষুধ প্রেসক্রাইব করতে পারেন না।',
        },
        {
          title: 'রোগীর নিরাপত্তা ও ভুল নির্ণয়ের ঝুঁকি',
          desc: 'পর্যাপ্ত প্রাতিষ্ঠানিক শিক্ষা ও ক্লিনিক্যাল প্রশিক্ষণ ছাড়া রোগ নির্ণয় করলে ভুল চিকিৎসা এবং জরুরি অবস্থায় রেফার করতে দেরি হওয়ার ঝুঁকি থাকে।',
        },
        {
          title: 'ওষুধের অপব্যবহার রোধ',
          desc: 'বৈজ্ঞানিক জ্ঞান ছাড়া উচ্চমাত্রার অ্যান্টিবায়োটিক, স্টেরয়েড বা ব্যথানাশক ওষুধের যথেচ্ছ ব্যবহারে অ্যান্টিবায়োটিক রেজিস্ট্যান্স তৈরি হয় ও জনস্বাস্থ্যের ক্ষতি হয়।',
        },
        {
          title: '‘ডাক্তার’ উপাধি ও শর্টকাট স্বীকৃতির বিরোধিতা',
          desc: 'স্বল্পমেয়াদী কোর্সের মাধ্যমে ‘ডাক্তার’ উপাধি বা চিকিৎসার সমতুল্য স্বীকৃতি দেওয়ার বিরোধিতা IMA বরাবরই করেছে, যাতে চিকিৎসার মান ও রোগীর আস্থা ক্ষুণ্ণ না হয়।',
        },
        {
          title: 'সরকারি পরিকাঠামো ও সুস্পষ্ট কর্মসীমা',
          desc: 'গ্রামীণ প্রাথমিক স্বাস্থ্যকেন্দ্রে (PHC) যোগ্য MBBS চিকিৎসক ও পরিকাঠামো বাড়ানোর পাশাপাশি স্বাস্থ্যকর্মীদের আইনি সীমারেখার মধ্যে (সচেতনতা, প্রাথমিক সহায়তা ও রেফারেল) কাজ করার ওপর জোর দেওয়া হয়।',
        },
      ],
    },
    bridgeTitle: 'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক কীভাবে এই দুই দৃষ্টিকোণের সমন্বয় করে',
    bridgeText:
      'আমাদের ১০ দফা নৈতিক শপথ WHO-এর তৃণমূল জনস্বাস্থ্য সচেতনতা মিশন এবং IMA-র রোগী-নিরাপত্তা ও আইনি সীমারেখার মধ্যে সেতুবন্ধন তৈরি করে: আমাদের সদস্যরা নামের আগে কখনোই "ডাক্তার" লেখেন না, নিজের প্রশিক্ষণের সীমা মেনে চলেন, জাতীয় অত্যাবশ্যকীয় ওষুধ তালিকা ও নির্দেশিকা সম্পর্কে সচেতন থাকেন এবং প্রয়োজনে দ্রুত নিবন্ধিত MBBS চিকিৎসকের কাছে রোগীকে পাঠান।',
  },
  hi: {
    kicker: 'वैश्विक एवं राष्ट्रीय दृष्टिकोण',
    title: 'ग्रामीण स्वास्थ्य कर्मियों पर WHO और IMA के दृष्टिकोण',
    subtitle:
      'जमीनी स्तर पर स्वास्थ्य जागरूकता की वैश्विक आवश्यकता और रोगी सुरक्षा के लिए भारत के वैधानिक मानकों का संतुलन',
    who: {
      badge: 'विश्व स्वास्थ्य संगठन (WHO)',
      title: 'सार्वभौमिक स्वास्थ्य कवरेज (UHC) में ग्रामीण स्वास्थ्य कर्मियों की भूमिका',
      summary:
        'WHO का मानना है कि विश्व की लगभग आधी आबादी ग्रामीण या दूरदराज़ क्षेत्रों में रहती है, जहाँ शहरों की तुलना में डॉक्टरों की संख्या बहुत कम है। ऐसे में प्रशिक्षित ग्रामीण स्वास्थ्य कर्मी सार्वभौमिक स्वास्थ्य सुरक्षा के महत्वपूर्ण आधार हैं।',
      points: [
        {
          title: 'प्राथमिक स्वास्थ्य के अग्रिम पंक्ति के रक्षक',
          desc: 'गाँवों में बीमारी होने पर लोग सबसे पहले इन्हीं के पास जाते हैं। प्रारंभिक मार्गदर्शन, आपातकालीन स्थिरीकरण और बड़े अस्पतालों में समय पर रेफर करने में ये सेतु का काम करते हैं।',
        },
        {
          title: 'बहु-कुशल सामुदायिक सहयोगी',
          desc: 'सीमित संसाधनों में भी सामान्य बुखार-संक्रमण, मातृ एवं शिशु स्वास्थ्य जागरूकता तथा संक्रामक व गैर-संक्रामक रोगों की प्राथमिक रोकथाम में योगदान देते हैं।',
        },
        {
          title: 'जनस्वास्थ्य एवं जागरूकता के शिल्पकार',
          desc: 'टीकाकरण अभियानों को सफल बनाने, मातृ एवं शिशु मृत्यु दर घटाने तथा स्वच्छता व पोषण के प्रति जागरूकता बढ़ाने में WHO इनकी भूमिका को आवश्यक मानता है।',
        },
        {
          title: 'सामाजिक एवं सांस्कृतिक विश्वास के प्रतीक',
          desc: 'स्थानीय भाषा, संस्कृति और जीवनशैली से जुड़े होने के कारण रोगी इन पर मानसिक विश्वास और भरोसा रख पाते हैं।',
        },
        {
          title: 'प्रशिक्षण एवं सुव्यवस्थित एकीकरण पर बल',
          desc: 'WHO सरकारों को प्रेरित करता है कि ग्रामीण स्वास्थ्य कर्मियों की उपेक्षा करने के बजाय उन्हें उचित प्रशिक्षण, उपकरण और स्पष्ट भूमिका के साथ स्वास्थ्य प्रणाली से जोड़ा जाए।',
        },
      ],
    },
    ima: {
      badge: 'इंडियन मेडिकल एसोसिएशन (IMA)',
      title: 'वैधानिक सीमाएँ, रोगी सुरक्षा एवं मानक चिकित्सा दृष्टिकोण',
      summary:
        'आधुनिक चिकित्सा विज्ञान (MBBS/पंजीकृत चिकित्सक) का प्रतिनिधित्व करने वाला संगठन IMA बिना मान्यता प्राप्त मेडिकल डिग्री के एलोपैथिक उपचार का विरोध करता है और रोगी सुरक्षा तथा पारदर्शी योग्यता पर कठोर बल देता है।',
      points: [
        {
          title: 'कानूनी एवं व्यावसायिक स्थिति',
          desc: 'देश के कानून और IMA दिशानिर्देशों के अनुसार, स्टेट मेडिकल काउंसिल के पंजीकरण और MBBS डिग्री के बिना आधुनिक एलोपैथिक चिकित्सा या दवाएं लिखना वैध नहीं है।',
        },
        {
          title: 'रोगी सुरक्षा और गलत निदान का जोखिम',
          desc: 'औपचारिक चिकित्सा शिक्षा और क्लिनिकल प्रशिक्षण के बिना रोग निदान करने से गलत उपचार और आपातकालीन रेफरल में देरी का गंभीर जोखिम रहता है।',
        },
        {
          title: 'दवाओं के दुरुपयोग की रोकथाम',
          desc: 'बिना वैज्ञानिक ज्ञान के उच्च-खुराक एंटीबायोटिक्स, स्टेरॉयड या दर्द निवारक के उपयोग से एंटीबायोटिक प्रतिरोध (AMR) और जनस्वास्थ्य को गंभीर नुकसान होता है।',
        },
        {
          title: '"डॉक्टर" उपाधि और शॉर्टकट मान्यता का विरोध',
          desc: 'IMA अल्पकालिक पाठ्यक्रमों के माध्यम से "डॉक्टर" उपाधि या चिकित्सा समतुल्यता देने का विरोध करता है ताकि चिकित्सा मानकों से समझौता न हो।',
        },
        {
          title: 'सरकारी PHC सुदृढ़ीकरण और स्पष्ट कार्य-सीमा',
          desc: 'ग्रामीण प्राथमिक स्वास्थ्य केंद्रों (PHC) में योग्य MBBS डॉक्टरों और बुनियादी ढाँचे को बढ़ाने के साथ-साथ स्वास्थ्य कर्मियों के लिए वैधानिक सीमा (जागरूकता, प्राथमिक सहायता और रेफरल) स्पष्ट रखी जाती है।',
        },
      ],
    },
    bridgeTitle: 'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक दोनों दृष्टिकोणों में समन्वय कैसे करता है',
    bridgeText:
      'हमारी 10-सूत्रीय नैतिक शपथ WHO के जमीनी जनस्वास्थ्य जागरूकता मिशन और IMA के रोगी-सुरक्षा व वैधानिक मानकों के बीच सेतु बनाती है: हमारे सदस्य कभी नाम के आगे "डॉक्टर" नहीं लगाते, अपने प्रशिक्षण की सीमा का पालन करते हैं, राष्ट्रीय अत्यावश्यक औषधि सूची (NLEM) दिशानिर्देशों का सम्मान करते हैं और आवश्यकता पड़ने पर रोगियों को पंजीकृत MBBS चिकित्सकों के पास रेफर करते हैं।',
  },
};

export const homeHighlightsContent = {
  en: {
    kicker: 'Our Ideals & Ethical Oath',
    title: 'Healthcare is Not a Commodity — It is a Human Right',
    subtitle:
      'Rooted in the humanitarian legacy of Dr. Henry Norman Bethune, our 10-Point Ethical Oath aligns WHO’s grassroots community health vision with strict statutory patient-safety boundaries.',
    cards: [
      {
        badge: '10-Point Pledge',
        title: 'Our Ethical Oath',
        desc: 'No unauthorized "Dr." title, full qualification transparency, strict adherence to training limits & NLEM guidelines, zero-ego accountability, and patient dignity first.',
        cta: 'Read Full 10-Point Oath',
        to: '/philosophy#oath',
      },
      {
        badge: '1890 – 1939',
        title: 'Dr. Henry Norman Bethune',
        desc: 'Canadian thoracic surgeon, inventor of Bethune Rib Shears, pioneer of mobile frontline blood transfusion, and lifelong champion of free universal healthcare.',
        cta: 'Explore His Legacy',
        to: '/philosophy#bethune',
      },
      {
        badge: 'WHO & IMA Alignment',
        title: 'Global Vision, Lawful Scope',
        desc: 'Honoring WHO’s recognition of rural health workers as frontline awareness defenders while strictly upholding IMA’s patient-safety & statutory referral boundaries.',
        cta: 'View WHO & IMA Perspectives',
        to: '/philosophy#perspectives',
      },
    ],
  },
  bn: {
    kicker: 'আমাদের আদর্শ ও নৈতিক শপথ',
    title: 'চিকিৎসা পণ্য নয় — চিকিৎসা মানুষের অধিকার',
    subtitle:
      'মহান মানবতাবাদী ডা. হেনরি নরম্যান বেথুনের আদর্শে অনুপ্রাণিত আমাদের ১০ দফা নৈতিক শপথ WHO-এর তৃণমূল স্বাস্থ্য সচেতনতার দৃষ্টিভঙ্গি এবং কঠোর আইনি ও রোগী-নিরাপত্তা সীমারেখার সমন্বয় ঘটায়।',
    cards: [
      {
        badge: '১০ দফা অঙ্গীকার',
        title: 'আমাদের নৈতিক শপথ',
        desc: 'নামের আগে অননুমোদিত ‘ডাক্তার’ শব্দ বর্জন, যোগ্যতার স্বচ্ছতা, প্রশিক্ষণের সীমা ও NLEM নির্দেশিকা মান্য করা, ভুল স্বীকার ও রোগীর মর্যাদা রক্ষা।',
        cta: 'সম্পূর্ণ ১০ দফা শপথ পড়ুন',
        to: '/philosophy#oath',
      },
      {
        badge: '১৮৯০ – ১৯৩৯',
        title: 'ডা. হেনরি নরম্যান বেথুন',
        desc: 'কানাডীয় বক্ষব্যাধি সার্জন, Bethune Rib Shears-এর উদ্ভাবক, বিশ্বের প্রথম ভ্রাম্যমাণ রক্ত সঞ্চালন ইউনিটের প্রতিষ্ঠাতা ও সর্বজনীন স্বাস্থ্যসেবার অগ্রদূত।',
        cta: 'তাঁর জীবনাদর্শ জানুন',
        to: '/philosophy#bethune',
      },
      {
        badge: 'WHO ও IMA সমন্বয়',
        title: 'বৈশ্বিক লক্ষ্য ও আইনি সীমা',
        desc: 'তৃণমূল সচেতনতায় WHO-এর দৃষ্টিভঙ্গিকে সম্মান জানিয়ে IMA-র রোগী-নিরাপত্তা, অ্যান্টি-কোয়াকেরি ও সময়মতো চিকিৎসক রেফারেলের নীতি কঠোরভাবে পালন।',
        cta: 'WHO ও IMA দৃষ্টিভঙ্গি দেখুন',
        to: '/philosophy#perspectives',
      },
    ],
  },
  hi: {
    kicker: 'हमारे आदर्श एवं नैतिक शपथ',
    title: 'चिकित्सा व्यापार नहीं — मनुष्य का अधिकार है',
    subtitle:
      'महान मानवतावादी डॉ. हेनरी नॉर्मन बेथ्यून की विरासत से प्रेरित हमारी 10-सूत्रीय नैतिक शपथ WHO के जमीनी जनस्वास्थ्य दृष्टिकोण और सख्त वैधानिक रोगी-सुरक्षा सीमाओं में संतुलन बनाती है।',
    cards: [
      {
        badge: '10-सूत्रीय संकल्प',
        title: 'हमारी नैतिक शपथ',
        desc: 'अनधिकृत "डॉक्टर" उपाधि से परहेज, योग्यता की पारदर्शिता, प्रशिक्षण सीमा एवं NLEM दिशानिर्देशों का पालन, त्रुटि स्वीकार्यता और रोगी की गरिमा को प्राथमिकता।',
        cta: 'पूरी 10-सूत्रीय शपथ पढ़ें',
        to: '/philosophy#oath',
      },
      {
        badge: '1890 – 1939',
        title: 'डॉ. हेनरी नॉर्मन बेथ्यून',
        desc: 'कनाडाई थोरैसिक सर्जन, Bethune Rib Shears के आविष्कारक, मोबाइल ब्लड ट्रांसफ्यूजन सेवा के अग्रदूत और निःशुल्क सार्वभौमिक स्वास्थ्य सेवा के प्रबल समर्थक।',
        cta: 'उनकी विरासत जानें',
        to: '/philosophy#bethune',
      },
      {
        badge: 'WHO और IMA समन्वय',
        title: 'वैश्विक दृष्टि, वैधानिक दायरा',
        desc: 'ग्रामीण जागरूकता में WHO की दृष्टि का सम्मान करते हुए IMA के रोगी-सुरक्षा, मानक उपचार और समय पर डॉक्टर रेफरल के नियमों का पूर्ण पालन।',
        cta: 'WHO और IMA दृष्टिकोण देखें',
        to: '/philosophy#perspectives',
      },
    ],
  },
};
