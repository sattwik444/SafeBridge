window.SAFEBRIDGE_DATA = {
  brand: {
    name: 'SafeBridge',
    subtitle: 'Guided help when you need it.'
  },

  i18n: {
    en: {
      subtitle: 'Guided help when you need it.',
      homeLead: 'You do not need to sign in or know legal terms to ask for help.',
      act1Title: 'I need help',
      act1Desc: 'For immediate assistance when you are unsafe or not sure what service you need.',
      act2Title: 'I need specific help',
      act2Desc: 'Choose a support area such as legal aid, domestic abuse, medical care, or shelter.',
      act3Title: 'Someone else needs help',
      act3Desc: 'For a friend, parent, teacher, witness, or worker helping another person.',
      navHome: 'Home',
      navCases: 'My Cases',
      navResources: 'Resources',
      navProfile: 'Profile',
      navSignIn: 'Sign in',
      navSafeContact: 'Safe Contact',
      goBack: 'Go back',
      needImmediateTitle: 'You need immediate help',
      needImmediateSub: 'We can help connect you to the appropriate emergency assistance.',
      getHelpNow: 'Get help now',
      cannotSpeak: 'I cannot safely speak',
      childPrompt: 'Do you need help?',
      childListen: 'Read aloud',
      knowYourRightsTitle: 'Know your rights'
    },
    hi: {
      subtitle: 'जब आपको ज़रूरत हो, सुरक्षित मार्गदर्शन।',
      homeLead: 'मदद मांगने के लिए लॉगिन करना या कानूनी शब्द जानना ज़रूरी नहीं है।',
      act1Title: 'मुझे तुरंत मदद चाहिए',
      act1Desc: 'अगर आप असुरक्षित हैं या समझ नहीं आ रहा कि किस सेवा से जुड़ें।',
      act2Title: 'मुझे विशेष मदद चाहिए',
      act2Desc: 'कानूनी सहायता, घरेलू हिंसा, चिकित्सा, आश्रय या बाल सुरक्षा चुनें।',
      act3Title: 'किसी और को मदद चाहिए',
      act3Desc: 'किसी बच्चे, दोस्त, परिवारजन या अन्य व्यक्ति के लिए मदद मांगें।',
      navHome: 'होम',
      navCases: 'मेरे केस',
      navResources: 'जानकारी',
      navProfile: 'प्रोफ़ाइल',
      navSignIn: 'लॉगिन',
      navSafeContact: 'सुरक्षित संपर्क',
      goBack: 'वापस जाएं',
      needImmediateTitle: 'आपको तुरंत मदद चाहिए',
      needImmediateSub: 'हम आपको सही आपातकालीन सहायता से जोड़ने में मदद कर सकते हैं।',
      getHelpNow: 'अभी मदद लें',
      cannotSpeak: 'मैं बोल नहीं सकती / सकता',
      childPrompt: 'क्या आपको मदद चाहिए?',
      childListen: 'सुनें (बोलकर बताएं)',
      knowYourRightsTitle: 'अपने अधिकार जानें'
    },
    es: {
      subtitle: 'Ayuda guiada cuando la necesitas.',
      homeLead: 'No necesitas iniciar sesión ni conocer términos legales para pedir ayuda.',
      act1Title: 'Necesito ayuda',
      act1Desc: 'Asistencia inmediata si estás en peligro o no sabes qué servicio necesitas.',
      act2Title: 'Necesito ayuda específica',
      act2Desc: 'Elige un área como apoyo legal, violencia doméstica, salud o refugio.',
      act3Title: 'Alguien más necesita ayuda',
      act3Desc: 'Para un familiar, docente, testigo o amigo que ayuda a otra persona.',
      navHome: 'Inicio',
      navCases: 'Mis casos',
      navResources: 'Recursos',
      navProfile: 'Perfil',
      navSignIn: 'Entrar',
      navSafeContact: 'Contacto seguro',
      goBack: 'Volver',
      needImmediateTitle: 'Necesitas ayuda inmediata',
      needImmediateSub: 'Podemos conectarte con la asistencia de emergencia adecuada.',
      getHelpNow: 'Pedir ayuda ahora',
      cannotSpeak: 'No puedo hablar con seguridad',
      childPrompt: '¿Necesitas ayuda?',
      childListen: 'Escuchar en voz alta',
      knowYourRightsTitle: 'Conoce tus derechos'
    }
  },

  teenSosOptions: [
    { id: "I'm lost", label: "I'm lost", sub: 'Sends live location & lost-person distress alert', color: 'amber', icon: 'map', silent: false },
    { id: 'Someone is following me', label: 'Someone is following me', sub: 'Police assistance SOS + live location updates', color: 'orange', icon: 'compass', silent: false },
    { id: 'Someone is taking me away', label: 'Someone is taking me away', sub: 'Urgent silent SOS for abduction or coercion', color: 'crimson', icon: 'shieldAlert', silent: true },
    { id: 'Someone is hurting me', label: 'Someone is hurting me', sub: 'Immediate protection request (112 + SafeBridge)', color: 'rose', icon: 'hand', silent: false },
    { id: "I'm injured / need an ambulance", label: "I'm injured / need an ambulance", sub: 'Urgent medical & ambulance assistance', color: 'emerald', icon: 'medical', silent: false },
    { id: "I'm trapped", label: "I'm trapped", sub: 'Rescue assistance alert with live location', color: 'blue', icon: 'lock', silent: false },
    { id: "I don't know", label: "I don't know", sub: 'Alert human responder for immediate assessment', color: 'purple', icon: 'spark', silent: false }
  ],

  teenSpecificCategories: [
    {
      id: 'unsafe-home',
      title: 'Unsafe at home',
      desc: 'Violence, neglect, family pressure or an unsafe home.',
      icon: 'homeHeart',
      tone: 'rose',
      officialLabel: 'Childline — 1098',
      officialNumber: '1098',
      partner: 'Childline 1098 & Safe Shelter Desk (Prototype)',
      routeTitle: 'Home Safety & Shelter Guidance',
      why: 'Connects with 1098 youth protection specialists for domestic abuse, neglect, forced marriage pressure, or safe shelter.',
      urgentDanger: true,
      questions: [
        'I feel unsafe at home right now',
        'I am facing violence or neglect',
        'I am under forced marriage or family pressure',
        'I need a safe place to stay',
        'I want to talk confidentially first',
        "I'm not sure"
      ]
    },
    {
      id: 'hurting-scaring',
      title: 'Someone is hurting or scaring me',
      desc: 'Bullying, abuse, harassment, threats or unwanted touching.',
      icon: 'shieldAlert',
      tone: 'orange',
      officialLabel: 'Childline — 1098',
      officialNumber: '1098',
      partner: 'Youth Protection & Anti-Bullying Desk (Prototype)',
      routeTitle: 'Protection From Abuse & Bullying',
      why: 'Covers bullying, sexual or physical abuse, relationship pressure, and threats with strict privacy.',
      urgentDanger: true,
      questions: [
        'I am being bullied, harassed, or threatened',
        'Someone touched or hurt me without my consent',
        'I am facing relationship pressure or threats',
        'It is happening at school or tuition',
        'I want confidential advice first',
        "I'm not sure"
      ]
    },
    {
      id: 'online-safety',
      title: 'Online safety',
      desc: 'Blackmail, online harassment, threats or leaked photos.',
      icon: 'laptop',
      tone: 'blue',
      officialLabel: 'Cybercrime Portal / 1098 / 1930',
      officialNumber: '1930 · cybercrime.gov.in',
      partner: 'Cyber Safety, Takedown & Fraud Desk (Prototype)',
      routeTitle: 'Online Safety & Cyber Help',
      why: 'Helps with cyberbullying, grooming, blackmail, impersonation, intimate-image abuse (cybercrime.gov.in / 1098), and cyber financial fraud (1930).',
      urgentDanger: true,
      questions: [
        'Someone is blackmailing or threatening me online',
        'Private photos or videos were shared or threatened',
        'Someone created a fake account or is stalking me',
        'Cyber financial scam or UPI fraud (1930)',
        'I need help reporting on cybercrime.gov.in',
        "I'm not sure"
      ]
    },
    {
      id: 'teen-legal',
      title: 'Legal assistance',
      desc: 'Your rights, complaints, police issues and legal aid.',
      icon: 'scale',
      tone: 'indigo',
      officialLabel: 'Call Legal Aid — 15100',
      officialNumber: '15100',
      partner: 'NALSA Free Legal Aid Desk — 15100 (Prototype)',
      routeTitle: 'Legal Assistance',
      why: 'Connects you to free legal aid (15100) and youth rights guidance for complaints, police interactions, or detention concerns.',
      urgentDanger: false,
      questions: [
        'I need urgent legal help',
        'I want to understand my rights',
        'I am being threatened or detained',
        'I need help filing a complaint',
        'I need a lawyer',
        "I'm not sure"
      ]
    },
    {
      id: 'mental-health',
      title: 'Mental health',
      desc: 'Emotional distress, anxiety or someone to talk to.',
      icon: 'heartPulse',
      tone: 'teal',
      officialLabel: 'Call Tele-MANAS — 14416',
      officialNumber: '14416',
      partner: 'Tele-MANAS Counseling Helpline — 14416 (Prototype)',
      routeTitle: 'Counseling & Emotional Support',
      why: 'Free, confidential 24/7 psychological support and counseling via Tele-MANAS (14416) or a SafeBridge listener.',
      urgentDanger: false,
      questions: [
        'I feel overwhelmed, anxious, or stressed',
        'I just need someone to talk to right now',
        'I am struggling after a frightening event',
        'I am scared I might hurt myself',
        'I prefer texting quietly instead of talking',
        "I'm not sure"
      ]
    },
    {
      id: 'teen-unsure',
      title: "I'm not sure",
      desc: 'Let us help you find the right assistance.',
      icon: 'compass',
      tone: 'purple',
      officialLabel: 'SafeBridge Responder / 1098',
      officialNumber: '1098',
      partner: 'SafeBridge Youth Triage & 1098 (Prototype)',
      routeTitle: 'Guided Youth Support Matching',
      why: 'You do not need to pick the perfect label. A SafeBridge responder helps assess what you need safely.',
      urgentDanger: false,
      questions: [
        'Multiple problems are happening at the same time',
        'I do not know which helpline applies to me',
        'I want a SafeBridge helper to assess privately',
        'I just want to know my safe options'
      ]
    }
  ],

  specificCategories: [
    {
      id: 'legal',
      title: 'Legal assistance',
      desc: 'Understand rights, detention, threats, complaints, legal representation.',
      icon: 'scale',
      partner: 'Verified Legal Support Partner — Prototype',
      routeTitle: 'Legal Aid Support',
      why: 'Based on what you selected, confidential legal guidance helps protect your rights before taking next steps.',
      questions: [
        'I need urgent legal help',
        'I want to understand my rights',
        'I am being threatened or detained',
        'I need help with a complaint',
        'I need a lawyer',
        "I'm not sure"
      ],
      rightsCategoryId: 'legal-aid'
    },
    {
      id: 'domestic',
      title: 'Domestic violence',
      desc: 'Help related to physical, emotional, sexual, financial or other domestic abuse.',
      icon: 'homeHeart',
      partner: 'Verified Domestic Support Partner — Prototype',
      routeTitle: 'Domestic Safety & Support',
      why: 'A trauma-informed specialist can help plan safe shelter, immediate protection, or confidential counseling without notifying anyone unsafe.',
      questions: [
        'I need a safe place to go right now',
        'I need immediate safety guidance',
        'I want to explore legal protection options',
        'I want to talk confidentially with a support worker',
        'Financial or document control is happening',
        "I'm not sure"
      ],
      rightsCategoryId: 'domestic-violence'
    },
    {
      id: 'medical',
      title: 'Medical assistance',
      desc: 'Urgent medical attention or health-related support.',
      icon: 'medical',
      partner: 'Verified Medical Care Partner — Prototype',
      routeTitle: 'Urgent Medical & Care Guidance',
      why: 'Medical care prioritizes your health and safety first, with confidential support options.',
      questions: [
        'Someone or I need urgent medical care',
        'I need confidential health guidance',
        'I need trauma-informed medical support',
        'I am worried about going to a clinic alone',
        "I'm not sure"
      ],
      rightsCategoryId: 'emergency-medical'
    },
    {
      id: 'child',
      title: 'Child protection',
      desc: 'Help for a child who may be unsafe, abused, lost, threatened or otherwise in need of protection.',
      icon: 'child',
      specialFlow: 'child-flow'
    },
    {
      id: 'authority',
      title: 'Authority / police-related issue',
      desc: 'Help when you believe an authority figure is threatening, intimidating, unlawfully restricting you, or misusing authority.',
      icon: 'shieldAlert',
      specialFlow: 'authority-flow'
    },
    {
      id: 'cyber',
      title: 'Cyber harassment',
      desc: 'Threats, blackmail, online abuse, intimate-image abuse, account-related harassment.',
      icon: 'laptop',
      partner: 'Verified Digital Safety Partner — Prototype',
      routeTitle: 'Digital Safety & Takedown Support',
      why: 'Digital safety specialists help secure accounts, preserve evidence safely, and guide reporting without escalating risk.',
      questions: [
        'Someone is blackmailing or threatening me online',
        'Private images are being shared or threatened',
        'My phone or accounts may be monitored',
        'I need help preserving messages safely',
        "I'm not sure"
      ],
      rightsCategoryId: 'online-harassment'
    },
    {
      id: 'mental',
      title: 'Mental health',
      desc: 'Mental-health or emotional crisis support.',
      icon: 'heartPulse',
      partner: 'Verified Crisis Support Partner — Prototype',
      routeTitle: 'Emotional & Crisis Support',
      why: 'Speaking or texting with a trained crisis listener offers calm, non-judgmental support right away.',
      questions: [
        'I feel overwhelmed or unsafe with my thoughts',
        'I am panicking after a frightening event',
        'I prefer silent text support right now',
        'I want ongoing emotional support',
        "I'm not sure"
      ],
      rightsCategoryId: 'emergency-medical'
    },
    {
      id: 'shelter',
      title: 'Safe shelter',
      desc: 'Finding appropriate emergency shelter or support.',
      icon: 'bed',
      partner: 'Verified Emergency Shelter Network — Prototype',
      routeTitle: 'Safe Shelter Placement Support',
      why: 'Shelter coordinators check safe availability and arrange discreet intake without sharing your location with unsafe contacts.',
      questions: [
        'I need a safe place for tonight',
        'I have children with me',
        'I need transport or discreet check-in help',
        'I want to learn what shelters provide',
        "I'm not sure"
      ],
      rightsCategoryId: 'domestic-violence'
    },
    {
      id: 'unsure',
      title: "I'm not sure",
      desc: 'For people who do not know which category applies.',
      icon: 'compass',
      partner: 'Verified Triage Support Desk — Prototype',
      routeTitle: 'Guided Support Matching',
      why: 'You never have to figure out categories alone. A trained guide listens briefly and matches the safest first step.',
      questions: [
        'I feel unsafe right now',
        'Something happened and I feel confused',
        'I want to talk quietly to someone who can guide me',
        'I want to check my options before deciding'
      ],
      rightsCategoryId: 'legal-aid'
    }
  ],

  authoritySituations: [
    'I am being threatened or intimidated',
    'I am being prevented from leaving',
    'My phone or belongings have been taken',
    'I am being pressured to contact my family',
    'I believe an authority is misusing their position',
    'I am unsure whether what is happening is lawful',
    'Someone in authority is hurting me',
    'Something else'
  ],

  authorityActions: [
    { id: 'immediate', title: 'Immediate emergency assistance', sub: 'Connect through an independent escalation pathway.', icon: 'alert' },
    { id: 'legal', title: 'Legal assistance', sub: 'Verified Independent Legal Counsel — Prototype', icon: 'scale' },
    { id: 'rights', title: 'Understand my rights', sub: 'Plain-language awareness on detention & device checks', icon: 'book' },
    { id: 'document', title: 'Document what happened', sub: 'Save a private local note (only if device is safe)', icon: 'note' },
    { id: 'trusted', title: 'Contact a trusted person', sub: 'Notify a pre-chosen trusted contact safely', icon: 'users' },
    { id: 'escalate', title: 'Escalate to an appropriate authority', sub: 'Independent Oversight & Ombudsman Route — Prototype', icon: 'shield' }
  ],

  childChoices: [
    { id: 'hurting', label: 'Someone is hurting me', tone: 'coral', icon: 'shield' },
    { id: 'scared', label: "I'm scared", tone: 'amber', icon: 'heart' },
    { id: 'lost', label: "I'm lost", tone: 'mint', icon: 'map' },
    { id: 'talk', label: 'I want to talk to someone', tone: 'blue', icon: 'chat' },
    { id: 'dont-know', label: "I don't know", tone: 'mint', icon: 'spark' }
  ],

  rightsGuides: [
    {
      id: 'police-interaction',
      title: 'Police interaction',
      summary: 'Calm steps during questioning or stops.',
      points: [
        'Stay calm and avoid physical confrontation to protect your immediate safety.',
        'You can ask calmly why you are being stopped or questioned.',
        'If you feel unsafe or pressured, you can ask to speak with a legal aid representative or trusted person.'
      ],
      relatedCategory: 'authority'
    },
    {
      id: 'detention',
      title: 'Detention',
      summary: 'Basic awareness if you are held or prevented from leaving.',
      points: [
        'In many jurisdictions, people held in custody have the right to know the reason and to inform a relative, friend, or lawyer.',
        'You generally do not have to sign statements you do not understand or agree with.',
        'Ask for independent legal representation as soon as it is safe to do so.'
      ],
      relatedCategory: 'authority'
    },
    {
      id: 'device-seizure',
      title: 'Phone / device seizure',
      summary: 'What to know if someone asks for or takes your phone.',
      points: [
        'Do not resist physically if someone tries to take your phone by force; prioritize your physical safety.',
        'Remember key phone numbers of a trusted person or lawyer separately if possible.',
        'Contact independent legal support to review whether a search or seizure followed lawful procedure.'
      ],
      relatedCategory: 'authority'
    },
    {
      id: 'child-protection',
      title: 'Child protection',
      summary: 'Children have the right to safety and care.',
      points: [
        'A child never has to prove an adult broke a law before asking for protection.',
        'Children should be spoken to gently in simple language without blame.',
        'Trusted teachers, doctors, and child-protection responders can help connect a child to safe care.'
      ],
      relatedCategory: 'child'
    },
    {
      id: 'domestic-violence',
      title: 'Domestic violence',
      summary: 'Abuse is not limited to physical harm.',
      points: [
        'Emotional, financial, verbal, and digital control are valid reasons to seek support.',
        'You can ask for help or explore safe shelter options without filing a formal police complaint first.',
        'Preparation helps protect you, children, and key documents.'
      ],
      relatedCategory: 'domestic'
    },
    {
      id: 'online-harassment',
      title: 'Online harassment',
      summary: 'Threats, stalking, blackmail, and image abuse.',
      points: [
        'If safe, take screenshots showing usernames, dates, and messages before blocking.',
        'Do not pay extortion demands; seek digital safety or legal help.',
        'Review device location sharing and account logins from a trusted device.'
      ],
      relatedCategory: 'cyber'
    },
    {
      id: 'emergency-medical',
      title: 'Emergency medical care',
      summary: 'Accessing health care when hurt or in crisis.',
      points: [
        'Urgent medical treatment focuses on stabilizing your health first.',
        'You can request a trauma-informed clinician or support person when available.',
        'Share only what feels safe while receiving immediate medical care.'
      ],
      relatedCategory: 'medical'
    },
    {
      id: 'legal-aid',
      title: 'Legal aid',
      summary: 'Free or low-cost legal guidance options.',
      points: [
        'Legal aid workers explain your options in plain language before you make decisions.',
        'Talking to legal aid does not automatically trigger a formal report unless required by local mandatory safety laws.',
        'You can bring a trusted support person when speaking with a lawyer if you wish.'
      ],
      relatedCategory: 'legal'
    }
  ],

  initialManagerPeople: [
    {
      id: 'USR-2041',
      name: 'Maya Sharma',
      personType: 'Adult',
      notes: 'Safe contact: Through trusted contact or quiet notification only.',
      history: [
        {
          caseId: 'SB-4P12',
          occurrence: '2nd case',
          date: 'Today, 8:55 PM',
          category: 'Domestic violence',
          status: 'Awaiting response',
          assistedBy: 'A. Nair (Assigned Queue)'
        },
        {
          caseId: 'SB-8K19',
          occurrence: '1st case',
          date: 'Nov 25, 2:10 PM',
          category: 'Legal assistance',
          status: 'Previously assisted',
          assistedBy: 'A. Nair & R. Verma — Helped with rights brief & safety guidance'
        }
      ]
    },
    {
      id: 'USR-1088',
      name: 'Child Referral #1088',
      personType: 'Child',
      notes: 'Requested quiet support without parent contact.',
      history: [
        {
          caseId: 'SB-7X42',
          occurrence: '1st case',
          date: 'Today, 9:38 PM',
          category: 'Child protection',
          status: 'Responder assigned',
          assistedBy: 'A. Nair — Child Safety Specialist'
        }
      ]
    }
  ],

  initialResponderCases: [
    {
      id: 'SB-7X42',
      personId: 'USR-1088',
      personName: 'Child Referral #1088',
      personType: 'Child',
      category: 'Child protection',
      priority: 'Immediate',
      locationStatus: 'Location available (Simulated)',
      status: 'Responder assigned',
      responder: 'A. Nair — Child Safety Specialist',
      delayed: true,
      commPreference: 'App notification only — Do not call',
      sensitiveSummary: 'Restricted Child Protection Note (Demo): Child requested quiet support from school corridor. No parent phone entered; trusted school counselor alerted in simulation.',
      timeline: [
        { label: 'Request received', time: '9:38 PM', done: true },
        { label: 'Assessment started', time: '9:39 PM', done: true },
        { label: 'Responder contacted', time: '9:40 PM', done: true },
        { label: 'Follow-up pending', time: 'Awaiting acknowledgment (6m elapsed)', done: false }
      ],
      auditLog: [
        '9:38 PM — Request SB-7X42 created without login gate',
        '9:39 PM — Routed to Child Protection Support — Prototype',
        '9:40 PM — Responder A. Nair assigned'
      ]
    },
    {
      id: 'SB-8K19',
      personId: 'USR-2041',
      personName: 'Maya Sharma',
      personType: 'Adult',
      category: 'Legal assistance',
      priority: 'Follow-up',
      locationStatus: 'Location not shared (User choice)',
      status: 'Previously assisted',
      responder: 'A. Nair & R. Verma — Legal Aid Partner',
      delayed: false,
      commPreference: 'SMS (Morning only)',
      sensitiveSummary: 'Restricted Legal Note (Demo): 1st case from Maya Sharma. Requested independent advice regarding unlawful restriction and device seizure concerns.',
      timeline: [
        { label: 'Request received', time: 'Nov 25, 2:10 PM', done: true },
        { label: 'Assessment started', time: 'Nov 25, 2:20 PM', done: true },
        { label: 'Responder contacted', time: 'Nov 25, 2:40 PM', done: true },
        { label: 'First visit / help provided', time: 'Nov 25, 4:15 PM', done: true }
      ],
      auditLog: [
        'Nov 25, 2:10 PM — 1st case SB-8K19 initiated by Maya Sharma',
        'Nov 25, 4:15 PM — Manager A. Nair & R. Verma assisted person'
      ]
    },
    {
      id: 'SB-4P12',
      personId: 'USR-2041',
      personName: 'Maya Sharma',
      personType: 'Adult',
      category: 'Domestic violence',
      priority: 'High priority',
      locationStatus: 'Approximate area shared',
      status: 'Awaiting response',
      responder: 'Unassigned — Shelter Queue',
      delayed: true,
      commPreference: 'Through trusted contact (Meera — Sister)',
      sensitiveSummary: 'Restricted Safety Note (Demo): Repeat contact (2nd case from Maya Sharma). Seeking emergency shelter options for self and 1 child.',
      timeline: [
        { label: 'Request received', time: '8:55 PM', done: true },
        { label: 'Assessment started', time: '8:57 PM', done: true },
        { label: 'Responder contacted', time: 'Pending', done: false },
        { label: 'Follow-up pending', time: 'Pending', done: false }
      ],
      auditLog: [
        '8:55 PM — 2nd case SB-4P12 submitted by Maya Sharma (Repeat flag)',
        '8:57 PM — Marked High priority for Shelter Network'
      ]
    }
  ],

  initialTrustedContacts: [
    {
      id: 'tc-1',
      name: 'Kavita Rao',
      relationship: 'Mother',
      method: 'Phone call',
      when: 'Urgent or missed check-in'
    },
    {
      id: 'tc-2',
      name: 'Neha Kulkarni',
      relationship: 'Friend',
      method: 'SMS / App message',
      when: 'Evening or urgent alerts'
    },
    {
      id: 'tc-3',
      name: 'Ms. Farah Ali',
      relationship: 'Support worker',
      method: 'App notification',
      when: 'Daytime (9 AM – 6 PM)'
    }
  ],

  icons: {
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    helpHand: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    compass: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    users: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    chevronRight: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    chevronLeft: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    speaker: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    folder: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    scale: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-3 7h6l-3-7z"/><path d="M19 7l-3 7h6l-3-7z"/></svg>',
    homeHeart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 17s-3.5-2.1-3.5-4.3a2 2 0 0 1 3.5-1.3 2 2 0 0 1 3.5 1.3C15.5 14.9 12 17 12 17z"/></svg>',
    medical: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>',
    child: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>',
    shieldAlert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    laptop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
    heartPulse: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    bed: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    alert: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    note: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    map: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    chat: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    hand: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    spark: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
  }
};
