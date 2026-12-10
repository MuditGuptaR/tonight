/**
 * Edit this file to personalize Aryan's ask-her-out page (/aryan).
 * Drop optional photos into public/assets/ and reference them below.
 */
window.DATE_CONFIG = {
  // Names & contact
  herNickname: 'Pretty Galaxy',
  yourName: 'Main Sheenu Raaton ki neend cheenu',
  whatsappNumber: '918005464474', // Country code + digits, no '+' or spaces

  // Slide 1: Cute mysterious opener
  opener: {
    heading: 'Hey Pretty Galaxy, quick question for today',
    body: 'Takes 30 seconds. Just a warm little bear with an evening idea—zero pressure, only good vibes.',
    cta: 'Open it',
  },

  // Slide 2: Playful note + Evening battery / vibe check
  vibeCheck: {
    heading: 'First, an official evening battery check',
    body: 'However your day went, I’d love to steal a little time with you today.',
    // Optional photo path inside public/assets/ (leave '' to show only the bear + note)
    photoUrl: '',
    photoCaption: 'Us > staying indoors',
    prompt: 'Slide to show your energy right now',
    initialValue: 74,
    levels: [
      { max: 20, label: 'Low battery — quiet chai & zero-effort drive only' },
      { max: 45, label: 'Slightly drained… fresh air and warm chai would fix it' },
      { max: 75, label: 'Could definitely step out for a bit and unwind' },
      { max: 100, label: 'Fully charged! Ready to head out right now' },
    ],
    cta: 'See what comes with it',
  },

  // Slide 3: Tap-to-claim Date Perks (pop all 4 to continue)
  perks: {
    heading: 'Perks included with tonight',
    hint: 'Tap all four to unlock the real question',
    bubbles: [
      { label: 'Chai & treats on me', detail: 'Chai Leela hot chai, or whatever you crave' },
      { label: 'Cozy movie night', detail: 'Your movie pick, zero scrolling debates & snacks ready' },
      { label: 'Unhurried pace', detail: 'A quick break or a long drive, totally your call' },
      { label: 'Easy pickup', detail: 'Just step out comfy, I’ll handle the rest' },
    ],
    cta: 'Okay, ask me',
  },

  // Slide 4: "Go out with me today?" + Hybrid dodging & pleading No button
  question: {
    heading: 'So, Pretty Galaxy… out with me today?',
    subtext: 'Choose wisely. One of these buttons is really craving chai with you.',
    yesLabel: 'Ha Bilkul',
    noInitialLabel: 'Aaj Nahi',
    pleadingLines: [
      'Wait… not even for a quick cup of chai?',
      'What if we just head to Chai-Leela for a bit?',
      'Look at him holding his tiny ears…',
      'You get full movie-night pick AND Sweet Dora Cakes!',
      'Just a short drive and fresh air, promise',
      'He already poured virtual chai in his little cup…',
      'Nice try—this button doesn’t even work today!',
    ],
  },

  // Slide 5: Single-select Outing Activity Picker
  activities: {
    heading: 'What sounds best for today?',
    subtext: 'Pick one vibe—or tell me your own idea.',
    options: [
      {
        id: 'fursat',
        badge: 'Featured spot',
        title: 'Chai Leela',
        desc: 'Slow down together at our cozy spot',
      },
      {
        id: 'street76',
        title: 'Eat at Street 76',
        desc: 'Good food out + Sweet Dora Cakes waiting for dessert',
      },
      {
        id: 'drive',
        title: 'Long Drive',
        desc: 'Windows down, your playlist, open road',
      },
      {
        id: 'bite',
        title: 'Quick Jamming',
        desc: 'Step out, sing along & vibe together',
      },
      {
        id: 'combo',
        title: 'Chai + Long Drive',
        desc: 'The undefeated evening duo',
      },
      {
        id: 'custom',
        title: 'Your Idea',
        desc: 'Tell me anything else you feel like',
        isCustom: true,
      },
    ],
    customLabel: 'What are you thinking?',
    customPlaceholder: 'e.g., Momos, ice cream walk, or a surprise spot',
    customHint: 'Write your idea above to continue',
    cta: 'Pick a time for today',
  },

  // Slide 6: Today-focused Time Picker + Suggestion
  timing: {
    heading: 'When works best today?',
    subtext: 'Pick a slot for tonight, or suggest your own exact time.',
    slots: [
      { id: '10pm', label: '10:00 PM' },
      { id: '1030pm', label: '10:30 PM' },
      { id: '11pm', label: '11:00 PM' },
      { id: 'later', label: '11:30 PM+' },
      { id: 'custom', label: 'I’ll suggest a time', isCustom: true },
    ],
    customTimeLabel: 'Suggest your exact time',
    customTimePlaceholder: 'e.g., 10:15 PM, 11:45 PM, or even later',
    customTimeRequiredHint: 'Type the time you prefer above to lock it in',
    noteLabel: 'Any craving, movie pick, or pickup note? (optional)',
    notePlaceholder: 'e.g., Extra adrak chai, or pick me up from…',
    cta: 'Lock in our plan',
  },

  // Slide 7: Date Pass Celebration & Reply
  celebration: {
    heading: 'It’s a date, Pretty Galaxy!',
    body: 'Your tonight pass is ready. Send it to me so I can get moving!',
    passStamp: 'Tonight’s Pass',
    passForPrefix: 'For',
    whatsappPrefix: 'Hey! I’m in for today ✨',
    whatsappCta: 'Send my answer on WhatsApp',
    copyCta: 'Copy reply message',
    copiedText: 'Copied! Paste it in chat',
    replayLabel: 'Watch it again',
  },
};
