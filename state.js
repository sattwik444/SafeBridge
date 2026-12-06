(function () {
  const DATA = window.SAFEBRIDGE_DATA;
  const urlParams = new URLSearchParams(window.location.search);
  const slot = urlParams.get('slot') || urlParams.get('demo') || 'main';
  const STORAGE_KEY = `safebridge_user_prefs_v3_${slot}`;

  function loadSavedPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function createInitialState(ignoreSaved = false) {
    const saved = ignoreSaved ? null : loadSavedPrefs();
    const savedLoggedIn = !!(saved && saved.user && saved.user.loggedIn);
    const savedRole = (saved && saved.user && saved.user.role) || 'user';
    const savedLockType = (saved && saved.security && saved.security.lockType) || 'none';
    const savedLockValue = (saved && saved.security && saved.security.lockValue) || '';

    return {
      screen: 'phone-home',
      history: [],
      lang: 'en',
      voiceEnabled: false,
      largeText: false,
      highContrast: false,
      connectionLost: false,
      cleanFrame: false,

      phone: {
        appInstalled: true,
        installing: false,
        installProgress: 0,
        recentApps: [], // [{ id: 'safebridge' | 'playstore', title, subtitle, kind }]
        beforeRecentsScreen: 'phone-home'
      },

      ageGate: {
        selectedAge: null,
        simplifiedMode: false
      },

      loginDraftRole: savedRole,

      user: {
        loggedIn: savedLoggedIn,
        role: savedRole, // 'user' | 'manager'
        name: (saved && saved.user && saved.user.name) || (savedRole === 'manager' ? 'A. Nair (Manager)' : 'Maya Sharma'),
        email: (saved && saved.user && saved.user.email) || 'maya.sharma@example.org'
      },

      security: {
        lockType: savedLockType, // 'none' | 'pin4' | 'pin6' | 'password' | 'pattern'
        lockValue: savedLockValue,
        locked: savedLoggedIn && savedLockType !== 'none',
        setupType: savedLockType === 'none' ? 'pin4' : savedLockType,
        setupPin: '',
        setupPattern: [],
        unlockInput: '',
        unlockPattern: [],
        lockError: ''
      },

      disguise: {
        mode: (saved && saved.disguise && saved.disguise.mode) || 'none',
        trigger: (saved && saved.disguise && saved.disguise.trigger) || 'star',
        clockTitleTaps: 0,
        gestureCount: 0,
        holdCount: 0,
        unlockedOnce: false
      },

      utilities: (() => {
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth();
        const d = now.getDate();
        const pad = n => String(n).padStart(2, '0');
        const todayKey = `${y}-${pad(m + 1)}-${pad(d)}`;
        const defaultEvents = {
          [todayKey]: ['Evening walk · 7:30 PM']
        };
        return {
          clock: {
            tab: 'world',
            alarms: [
              { id: 'al-1', time: '07:00 AM', label: 'Morning', enabled: true },
              { id: 'al-2', time: '09:30 PM', label: 'Evening reminder', enabled: false }
            ],
            timerTotal: 300,
            timerLeft: 300,
            timerRunning: false
          },
          calendar: {
            year: y,
            month: m,
            selectedDay: d,
            events: (saved && saved.calendarEvents) ? saved.calendarEvents : defaultEvents
          },
          music: {
            trackIndex: 0,
            langFilter: 'All',
            playing: false,
            elapsedSecs: 0,
            repeat: false,
            tracks: [
              { title: 'Evening Rain', artist: 'Ambient Studio', lang: 'English', duration: '3:42', durationSecs: 222, pitchOffset: 1.0 },
              { title: 'Ocean Lanterns', artist: 'Nora Vale', lang: 'English', duration: '3:15', durationSecs: 195, pitchOffset: 1.12 },
              { title: 'Shaam Ke Sur', artist: 'Rohan Sen', lang: 'Hindi', duration: '4:05', durationSecs: 245, pitchOffset: 1.0 },
              { title: 'Barish Mein', artist: 'Kavya Nair', lang: 'Hindi', duration: '3:30', durationSecs: 210, pitchOffset: 0.94 },
              { title: 'Akash Neel', artist: 'Anirban Roy', lang: 'Bengali', duration: '3:54', durationSecs: 234, pitchOffset: 1.0 },
              { title: 'Bikel Bela', artist: 'Sohini Das', lang: 'Bengali', duration: '3:20', durationSecs: 200, pitchOffset: 1.06 }
            ]
          },
          calculator: {
            display: '0',
            expr: '',
            prev: null,
            op: null,
            resetNext: false,
            rawSequence: ''
          }
        };
      })(),

      emergency: {
        active: false,
        refId: 'SB-7X42-91',
        silentMode: false,
        routeTitle: 'Emergency Support',
        partner: 'Verified Emergency Support Desk — Prototype',
        connectStage: 1,
        forSomeoneElse: null,
        lastUpdateTime: '9:42 PM',
        locationAvailable: true
      },

      specific: {
        categoryId: 'legal',
        selectedQuestion: null,
        step: 1
      },

      authority: {
        selectedSituation: null,
        step: 1,
        incidentNotes: []
      },

      child: {
        selectedChoice: null,
        locationAvailable: true,
        placeHint: null,
        connected: false,
        gpsStatus: 'idle', // 'idle' | 'fetching' | 'live' | 'fallback'
        lat: null,
        lng: null,
        accuracy: null,
        locationSource: 'gps',
        sosSent: false,
        sosType: null,
        sosCaseId: null
      },

      childCall: {
        active: false,
        callId: null,
        caseId: null,
        status: 'idle', // 'idle' | 'connecting' | 'connected-live' | 'missed'
        stageText: '',
        targetUnit: 'R1',
        seconds: 0,
        muted: false,
        speaker: true,
        smsSent: false,
        returnScreen: 'child-flow'
      },

      teenEmergency: {
        sosSent: false,
        sosType: null,
        sosCaseId: null,
        subLabel: ''
      },

      victimIncomingCallback: null,

      someoneElse: {
        who: null,
        danger: null,
        withThem: null,
        knowLocation: null,
        canCommunicate: null,
        helpType: null,
        step: 1,
        teenView: 'menu', // 'menu' | 'report' | 'submitted'
        reportType: 'Physical harm / threat',
        reportDesc: '',
        victimAge: '11–17',
        incidentLocation: '',
        incidentDateTime: '',
        evidenceName: '',
        evidenceSafe: false,
        anonymous: true,
        submittedRefId: null
      },

      communication: {
        methods: ['app'],
        cannotReceive: false,
        safeTime: 'Only when I initiate contact'
      },

      trustedContacts: JSON.parse(JSON.stringify(DATA.initialTrustedContacts)),
      rightsExpandedId: 'police-interaction',
      chatLoading: false,
      chatProvider: 'prototype-fallback',
      chatMessages: [
        { sender: 'llm', text: 'You are connected to a simulated SafeBridge support guide. Take your time—short messages or single words are completely fine.', time: '9:42 PM' }
      ],

      demoMode: null, // 'user' | 'manager' | null

      responder: {
        filter: 'all',
        selectedCaseId: 'SB-4P12',
        selectedPersonId: 'USR-2041',
        unlockedSensitiveIds: {},
        activeUnitId: 'R1',
        incomingCall: null,
        activeCallId: null,
        callMuted: false,
        myLat: null,
        myLng: null,
        myAccuracy: null,
        responders: [],
        missedCalls: [],
        smsAlerts: [],
        summary: { active: 24, immediate: 1, high: 1, followup: 1, awaiting: 1 },
        cases: JSON.parse(JSON.stringify(DATA.initialResponderCases)),
        people: JSON.parse(JSON.stringify(DATA.initialManagerPeople))
      }
    };
  }

  window.SafeBridgeState = {
    state: createInitialState(false),
    reset(clearStorage = true) {
      if (clearStorage) {
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      }
      this.state = createInitialState(clearStorage);
    },
    persistAll() {
      const s = this.state;
      savePrefs({
        user: {
          loggedIn: s.user.loggedIn,
          role: s.user.role,
          name: s.user.name,
          email: s.user.email
        },
        disguise: {
          mode: s.disguise.mode,
          trigger: s.disguise.trigger
        },
        security: {
          lockType: s.security.lockType,
          lockValue: s.security.lockValue
        },
        calendarEvents: s.utilities.calendar.events
      });
    },
    persistDisguise() {
      this.persistAll();
    },
    getActiveDisguiseMode() {
      if (!this.state.user.loggedIn || this.state.user.role !== 'user') return 'none';
      return this.state.disguise.mode || 'none';
    },
    isManager() {
      return this.state.user.loggedIn && this.state.user.role === 'manager';
    },
    t(key) {
      const lang = this.state.lang || 'en';
      return (DATA.i18n[lang] && DATA.i18n[lang][key]) || DATA.i18n.en[key] || key;
    },
    isEmergencyScreen() {
      return [
        'immediate-help',
        'emergency-connecting',
        'request-status',
        'post-emergency-case',
        'child-flow',
        'child-emergency',
        'authority-flow',
        'responder-chat'
      ].includes(this.state.screen);
    },
    isShelllessScreen() {
      return [
        'phone-home',
        'phone-recents',
        'disguise-clock',
        'disguise-calendar',
        'disguise-music',
        'disguise-calculator'
      ].includes(this.state.screen);
    }
  };
})();
