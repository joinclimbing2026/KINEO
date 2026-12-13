import { useApp } from './store';

const en = {
  tagline: 'EVERY MOVE COUNTS',
  loginSub: 'Log every route. See how far you climb.',
  phonePh: '8X XXX XXXX', getOtp: 'Get OTP', or: 'or', google: 'Continue with Google', apple: 'Continue with Apple',
  consentA: 'By continuing, you agree to the ', terms: 'Terms of Use', and: ' and ', privacy: 'Privacy Policy',
  phoneErr: 'Enter a valid mobile number',
  otpTitle: 'Enter the 6-digit code', otpSent: 'Sent to', change: 'change', resendIn: 'Resend in', resend: 'Resend code',
  otpHint: 'Hint: the code is 123456 (prototype only)', verify: 'Verify', otpWrong: 'Wrong code, try again',
  next: 'Next', back: 'Back', skip: 'Skip', save: 'Save', close: 'Close', cancel: 'Cancel', done: 'Done',
  aboutT: "Let's get to know you", aboutS: 'Used to set up your character and tailor tips to you',
  nickL: 'Nickname at the gym', nickPh: 'Nickname', nickE1: 'Add a nickname first', nickE2: 'Too long — max 20 characters',
  genderL: 'Gender', genderH: 'Sets your starting character — style it any way you like', gM: 'Male', gF: 'Female', gX: 'Prefer not to say',
  dobL: 'Date of birth', dobH: 'Never shown to others', dobPh: 'Pick your birthday',
  errGender: 'Pick a gender first ("Prefer not to say" is fine)', errDob: 'Add your date of birth first', errAge: 'Kineo is for ages 13 and up',
  avT: 'Create your climber', avRandom: 'Random', avUse: 'Use this one', avSkin: 'Skin', avHair: 'Hair', avHairColor: 'Hair color', avTop: 'Top', avTopColor: 'Top color', avHat: 'Hat',
  lifeT: 'Your lifestyle', lifeS: '3 quick questions so Kineo can give better tips', actL: 'How active is a normal day?',
  act_desk: 'Mostly sitting', act_desk_d: 'Office work, study, driving', act_mix: 'Somewhat active', act_mix_d: 'A mix of walking and standing', act_active: 'Very active', act_active_d: 'On your feet or lifting most of the day',
  freqL: 'Workout days per week', freq_0: 'Rarely', freq_12: '1–2 days', freq_34: '3–4 days', freq_5: '5+ days',
  goalL: 'What do you want from Kineo?', goalH: 'Pick any', goal_strong: 'Get stronger', goal_skill: 'Level up', goal_weight: 'Manage weight', goal_stress: 'De-stress', goal_habit: 'Build a habit', goal_friends: 'Find workout buddies',
  errLife: 'Answer the first 2 questions first',
  healthT: 'Any health issues or injuries to watch out for?', healthS: 'e.g. joint or back pain, blood pressure, heart, or pregnancy — Kineo will keep its tips on the safe side',
  h_no: 'No', h_yes: 'Yes', h_skip: 'Prefer not to say', hNotePh: 'Add a short note if you like, e.g. old right ring-finger injury',
  hConsent: 'I agree to let Kineo store and use this health info to tailor tips. I can delete it anytime in Settings.',
  hFoot: "Only you can see this — never on your profile or in the community · Kineo's tips are not medical advice",
  errHPick: 'Pick an answer first', errHConsent: 'Tick the consent box, or choose "Prefer not to say"',
  sportT: 'What do you want to log?', sportS: 'You can change or add more later in Settings', climb: 'Climbing', climbD: 'Bouldering · Top rope · Lead', letsGo: "Let's go", errSport: 'Pick a sport first',
  introS: 'Every route counts',
  gymT: 'Where do you climb most?', gymS: 'Pick one home gym — you can still log at any gym', gymSearch: 'Search gym or area', gymNone: 'No gym found — add it yourself', gymAdd: '+ Add a new gym', firstLog: 'Log my first route',
  sysV: 'V-scale', sysColor: 'Colors', sysCircuit: 'Circuit',
  hi: 'Hi', tabCommunity: 'Community', tabMe: 'Me', allGyms: 'All gyms',
  thisWeek: 'This week', routes: 'routes', wkSub: 'Sent {s} · {d} gym days', keepGoing: 'Keep going', myPosts: 'My posts',
  fAll: 'All', fShared: 'Shared', fPrivate: 'Private', private: 'Private', shareToFeed: 'Share to feed', sharedToast: 'Shared to the feed',
  nothingHere: 'Nothing here yet', emptyT: 'All clear — go climb!', emptyS: 'Log your first route and your progress shows up here', logRoute: 'Log route',
  cheer: 'Cheer', cheered: 'Cheered', beta: 'Beta', clip: 'Clip · attempt', attemptsN: '{n} attempts · {c} clips',
  st_sent: 'Sent', st_flash: 'Flash', st_project: 'Project',
  logT: 'Log route', logFirst: 'Your first route', gym: 'Gym', grade: 'Grade', holdColor: 'Hold color', style: 'Style · pick 1–3', holdTypes: 'Hold types · optional', status: 'Status',
  sentSub: 'Topped it', flashSub: 'First try', projSub: 'Still working', attempts: 'Attempts', flashLock: 'Flash = 1 attempt, locked', note: 'Note · optional', notePh: 'Short beta to remind yourself',
  shareFeed: 'Share to feed', shareFeedS: 'Still counts in your stats if private', errStyle: 'Pick at least 1 style', colorSys: 'This gym uses colors, easiest to hardest',
  circuitSys: 'Circuit grading · tag = difficulty, pick hold color below', tierStart: 'Start here', tierFund: 'Fundamentals', tierTry: 'Try hard', tierBrave: 'For the brave', special: 'Special', project: 'Project',
  wallAngle: 'Wall angle', wallFeature: 'Wall features', movement: 'Movement',
  hold_yellow: 'Yellow', hold_green: 'Green', hold_blue: 'Blue', hold_red: 'Red', hold_purple: 'Purple', hold_pink: 'Pink', hold_orange: 'Orange', hold_black: 'Black', hold_white: 'White',
  circ: 'Red|Red/Orange|Orange|Orange/Yellow|Yellow|Yellow/Green|Green|Green/Blue|Blue|Blue/Purple|Purple|Purple/Black|Black',
  plusOne: '+1 attempt', markSent: 'Sent it', routeT: 'Route', plusToast: '+1 attempt logged',
  celSent: 'Sent!', celFlash: 'Flash!', celProject: 'Saved as project', celSentS: '{g} done', celFlashS: '{g} on the first try', celProjS: 'Keep at it — you will get it', celBtn: 'Nice', celShare: 'View route',
  boardT: "This month's ranks", daysLeft: '{n} days left', pts: 'pts', you: 'you', tops: 'Tops', best: 'best',
  editAvatar: 'Edit avatar', settings: 'Settings', week: 'Week', month: 'Month', year: 'Year', all: 'All',
  sTops: 'Tops', sFlash: 'Flash', sDays: 'Gym days', sBest: 'Top grade', vsLast: 'vs last period', yourStyle: 'Your style',
  lockMonth: 'Unlock monthly stats', lockYear: 'Unlock yearly stats', lockAll: 'Unlock all-time stats',
  lockSub: 'Look back further, compare month to month, and see which styles are really improving', unlockPro: 'Unlock with Kineo Pro', stickWeek: 'Stick with weekly for now',
  askKineo: 'Ask Kineo', aiSub: 'AI assistant · based on your logged routes', aiPh: 'Ask anything about climbing…', aiDisc: 'AI can make mistakes. Always check safety with gym staff.',
  aiGreet: "Hi {n}! I'm Kineo.\nAsk me anything about climbing — I'll look at the routes you've logged.",
  aiLockT: 'Ask Kineo is a Pro feature', aiLockS: 'Kineo reads the routes you log and tells you what to train next. Ask it anything about climbing.', later: 'Maybe later',
  aiQ1: "What's my weak spot this month?", aiQ2: 'Which route should I project?', aiQ3: 'How should I warm up?',
  aiFallback: "Thanks for asking! In this prototype I answer the suggested topics best — the real version will answer anything.",
  aiHealth: '\n\nYou mentioned something to watch out for — stop if anything hurts, and check with a doctor or physio before upping the load.',
  switchSport: 'Switch sport', mySports: 'My sports', soon: 'Coming soon', notYet: 'Not available yet', notify: 'Notify me', notified: "You're on the list", notifyToast: "We'll let you know when {s} is ready",
  sp_run: 'Running', sp_gym: 'Weight training', sp_bike: 'Cycling', sp_swim: 'Swimming', sp_yoga: 'Yoga', routesLogged: '{n} routes logged',
  proTag: 'Climb smarter, with your own data', proB1: 'Unlimited Ask Kineo', proB1s: 'AI reads the routes you log and tells you what to train next',
  proB2: 'Monthly, yearly & all-time stats', proB2s: 'Look back further and compare month to month', proB3: 'New Pro features first', proB3s: 'Pro members always get new tools first',
  choosePlan: 'Choose a plan', yearly: 'Yearly', monthly: 'Monthly', ySub: 'Just ฿66 a month', mSub: 'Cancel anytime', perYear: '/year', perMonth: '/month', trial7: '7 days free', save33: 'Save 33%',
  tlTitle: 'How the free trial works', tlToday: 'Today', tl1: 'Unlock all of Pro, nothing to pay yet', tl2: 'We remind you before the trial ends', tl3: "You're charged ฿790/year · cancel before then and pay nothing",
  ctaY: 'Start 7-day free trial', ctaM: 'Subscribe for ฿99/month', ctaSubY: '7 days free, then ฿790/year · auto-renews, cancel anytime', ctaSubM: '฿99/month · auto-renews monthly, cancel anytime', busy: 'Processing…',
  legal: 'Payment is charged to your App Store or Google Play account at confirmation of purchase. Subscriptions renew automatically unless cancelled at least 24 hours before the end of the period. Manage or cancel in your store account settings.',
  restore: 'Restore purchases', restoreNone: 'No previous purchases found on this account', okT: 'Welcome to Kineo Pro', okS: 'Ask Kineo and all your stats are unlocked',
  okTrial: "Free until {d} — we'll remind you before you're charged", okMonth: 'Next renewal {d}', okBtn: "Let's go",
  membership: 'Membership', promoS: 'Unlock Ask Kineo and all stats · 7-day free trial', active: 'Active', manage: 'Manage subscription', manageToast: 'Opens subscription settings in the store',
  stY: 'Yearly · free trial until {d}, then ฿790/year', stM: 'Monthly · renews {d} · ฿99/month',
  aboutMe: 'About me', sport: 'Sport', dob: 'Date of birth', lifestyle: 'Lifestyle', healthInfo: 'Health info', h_none: 'None', h_saved: 'Yes · saved', h_notShared: 'Not shared', delete: 'Delete', hDeleted: 'Health info deleted',
  privacyS: 'Privacy', pubProfile: 'Public profile', pubProfileS: 'Others see your main stats, radar and shared routes', hideBoard: 'Hide me from the leaderboard', hideBoardS: "You won't appear in the list, but you'll still see your rank",
  autoShare: 'Auto-share new routes to the feed', autoShareS: 'You can change it each time you log', appearance: 'Appearance', light: 'Light', darkT: 'Dark', system: 'System',
  language: 'Language', account: 'Account', homeGym: 'Home gym', deleteAll: 'Delete all data', deleteAsk: 'Delete all your data? This cannot be undone.', deleted: 'All data deleted', signOut: 'Sign out',
  emailPh: 'you@email.com', emailErr: 'Enter a valid email', otpSentEmail: 'Sent to',
  report: 'Report', reportT: 'Report this post', reportS: 'Why are you reporting it?', reportThanks: "Thanks, we'll review it",
  rp_spam: 'Spam or advertising', rp_harassment: 'Harassment or hate', rp_inappropriate: 'Inappropriate content (sexual, violent)', rp_false_info: 'Misleading or fake info (e.g. fake grades/gym)', rp_other: 'Other',
  block: 'Block this user', blockT: 'Block {n}?', blockS: "You won't see their posts any more. You can unblock in Settings.", blockedToast: 'User blocked', unblock: 'Unblock', blockedUsers: 'Blocked users', noBlocked: 'No blocked users',
  filterErr: 'Please remove inappropriate words', contact: 'Contact support', termsL: 'Terms of Use', privacyL: 'Privacy Policy', deleteAcct: 'Delete account and all data', deleteAcctAsk: 'Delete your account and all data? This cannot be undone.', deleteFail: "Couldn't delete the account. Try again.", more: 'More',
  attemptsOnly: '{n} attempts',
  soonToast: 'Coming soon', linkToast: 'Opens the web page (prototype)',
};
export type Key = keyof typeof en;

const th: Record<Key, string> = {
  tagline: 'EVERY MOVE COUNTS',
  loginSub: 'บันทึกทุกเส้น ดูว่าปีนเก่งขึ้นแค่ไหน',
  phonePh: '8X XXX XXXX', getOtp: 'ขอรหัส OTP', or: 'หรือ', google: 'ต่อด้วย Google', apple: 'ต่อด้วย Apple',
  consentA: 'การดำเนินการต่อถือว่ายอมรับ ', terms: 'ข้อกำหนดการใช้งาน', and: ' และ ', privacy: 'นโยบายความเป็นส่วนตัว',
  phoneErr: 'ใส่เบอร์มือถือให้ถูกต้อง',
  otpTitle: 'ใส่รหัส 6 หลัก', otpSent: 'ส่งไปที่', change: 'แก้เบอร์', resendIn: 'ขอรหัสใหม่ได้ใน', resend: 'ขอรหัสใหม่',
  otpHint: 'ใบ้: รหัสคือ 123456 (เฉพาะ prototype)', verify: 'ยืนยัน', otpWrong: 'รหัสไม่ถูก ลองอีกครั้ง',
  next: 'ต่อไป', back: 'กลับ', skip: 'ข้าม', save: 'บันทึก', close: 'ปิด', cancel: 'ยกเลิก', done: 'เสร็จ',
  aboutT: 'ทำความรู้จักกันหน่อย', aboutS: 'ใช้ตั้งตัวละครและปรับคำแนะนำให้เหมาะกับคุณ',
  nickL: 'ชื่อเล่นที่ยิม', nickPh: 'ชื่อเล่น', nickE1: 'ใส่ชื่อเล่นก่อนนะ', nickE2: 'ยาวไป ไม่เกิน 20 ตัวอักษร',
  genderL: 'เพศ', genderH: 'ใช้ตั้งตัวละครเริ่มต้น แต่งต่อได้ตามใจ', gM: 'ชาย', gF: 'หญิง', gX: 'ไม่ระบุ',
  dobL: 'วันเกิด', dobH: 'ไม่แสดงให้คนอื่นเห็น', dobPh: 'เลือกวันเกิด',
  errGender: 'เลือกเพศก่อนนะ (เลือก "ไม่ระบุ" ได้)', errDob: 'ใส่วันเกิดก่อนนะ', errAge: 'Kineo ใช้ได้ตั้งแต่อายุ 13 ปีขึ้นไป',
  avT: 'สร้างนักปีนของคุณ', avRandom: 'สุ่ม', avUse: 'ใช้ตัวนี้แหละ', avSkin: 'สีผิว', avHair: 'ทรงผม', avHairColor: 'สีผม', avTop: 'เสื้อ', avTopColor: 'สีเสื้อ', avHat: 'หมวก',
  lifeT: 'ไลฟ์สไตล์ของคุณ', lifeS: 'ตอบสั้นๆ 3 ข้อ Kineo จะได้แนะนำได้ตรงขึ้น', actL: 'ปกติวันๆ ขยับตัวแค่ไหน',
  act_desk: 'นั่งเป็นหลัก', act_desk_d: 'ทำงานออฟฟิศ เรียน ขับรถ', act_mix: 'ขยับบ้าง', act_mix_d: 'เดินบ้าง ยืนบ้าง สลับกัน', act_active: 'ใช้แรงเยอะ', act_active_d: 'เดินหรือยกของเกือบทั้งวัน',
  freqL: 'ออกกำลังกายกี่วันต่อสัปดาห์', freq_0: 'แทบไม่เลย', freq_12: '1–2 วัน', freq_34: '3–4 วัน', freq_5: '5 วันขึ้นไป',
  goalL: 'อยากได้อะไรจาก Kineo', goalH: 'เลือกได้หลายข้อ', goal_strong: 'แข็งแรงขึ้น', goal_skill: 'เก่งขึ้น', goal_weight: 'คุมน้ำหนัก', goal_stress: 'คลายเครียด', goal_habit: 'สร้างวินัย', goal_friends: 'หาเพื่อนออกกำลัง',
  errLife: 'ตอบ 2 ข้อแรกก่อนนะ',
  healthT: 'มีปัญหาสุขภาพหรืออาการบาดเจ็บที่ควรระวังไหม', healthS: 'เช่น เจ็บข้อ หลัง ความดัน หัวใจ หรือตั้งครรภ์ Kineo จะได้แนะนำแบบระวังให้',
  h_no: 'ไม่มี', h_yes: 'มี', h_skip: 'ไม่ขอตอบ', hNotePh: 'เล่าสั้นๆ ได้ ไม่บังคับ เช่น เคยเจ็บนิ้วนางขวา',
  hConsent: 'ยินยอมให้ Kineo เก็บและใช้ข้อมูลสุขภาพนี้เพื่อปรับคำแนะนำ ลบได้ทุกเมื่อในตั้งค่า',
  hFoot: 'ข้อมูลนี้เห็นแค่คุณ ไม่แสดงในโปรไฟล์หรือคอมมูนิตี · คำแนะนำจาก Kineo ไม่ใช่คำแนะนำทางการแพทย์',
  errHPick: 'เลือกคำตอบก่อนนะ', errHConsent: 'ติ๊กยินยอมก่อน หรือเลือก "ไม่ขอตอบ"',
  sportT: 'อยากบันทึกกีฬาอะไร', sportS: 'เปลี่ยนหรือเพิ่มทีหลังได้ในตั้งค่า', climb: 'ปีนผา', climbD: 'โบลเดอร์ · ท็อปโรป · ลีด', letsGo: 'เริ่มเลย', errSport: 'เลือกกีฬาก่อนนะ',
  introS: 'ทุกเส้นที่ปีน นับหมด',
  gymT: 'ปีนที่ไหนบ่อยสุด', gymS: 'ตั้งยิมประจำได้ 1 ที่ แต่บันทึกที่ยิมไหนก็ได้', gymSearch: 'ค้นชื่อยิม หรือเขต', gymNone: 'ยังไม่มียิมนี้ เพิ่มเองได้เลย', gymAdd: '+ เพิ่มยิมใหม่', firstLog: 'ไปบันทึกเส้นแรก',
  sysV: 'ระบบ V', sysColor: 'ระบบสี', sysCircuit: 'ระบบเซอร์กิต',
  hi: 'หวัดดี', tabCommunity: 'คอมมูนิตี้', tabMe: 'ของฉัน', allGyms: 'ทุกยิม',
  thisWeek: 'สัปดาห์นี้', routes: 'เส้น', wkSub: 'ส่ง {s} · ไปยิม {d} วัน', keepGoing: 'ลุยต่อ', myPosts: 'โพสต์ของฉัน',
  fAll: 'ทั้งหมด', fShared: 'เผยแพร่', fPrivate: 'ไม่เผยแพร่', private: 'ไม่เผยแพร่', shareToFeed: 'เผยแพร่ลงฟีด', sharedToast: 'เผยแพร่ลงฟีดแล้ว',
  nothingHere: 'ยังไม่มีโพสต์ในหมวดนี้', emptyT: 'ยังโล่งอยู่ ไปปีนมาก่อน', emptyS: 'บันทึกเส้นแรก แล้วจะเห็นพัฒนาการตรงนี้', logRoute: 'บันทึกเส้น',
  cheer: 'เชียร์', cheered: 'เชียร์แล้ว', beta: 'คุย beta', clip: 'คลิป · รอบที่', attemptsN: '{n} ครั้ง · {c} คลิป',
  st_sent: 'ส่งแล้ว', st_flash: 'แฟลช', st_project: 'โปรเจกต์',
  logT: 'บันทึกเส้น', logFirst: 'เส้นแรกของคุณ', gym: 'ยิม', grade: 'เกรด', holdColor: 'สีโฮลด์', style: 'สไตล์ · เลือก 1–3', holdTypes: 'ประเภทโฮลด์ · ไม่ใส่ก็ได้', status: 'สถานะ',
  sentSub: 'ขึ้นถึงแล้ว', flashSub: 'รอบแรกก็ผ่าน', projSub: 'ยังลุยอยู่', attempts: 'ครั้ง', flashLock: 'แฟลช = 1 รอบ ล็อกไว้', note: 'โน้ต · ไม่ใส่ก็ได้', notePh: 'beta สั้นๆ ไว้เตือนตัวเอง',
  shareFeed: 'แชร์ลงฟีด', shareFeedS: 'ไม่แชร์ก็ยังนับเข้าสถิติ', errStyle: 'เลือกสไตล์อย่างน้อย 1 อย่าง', colorSys: 'ยิมนี้ใช้ระบบสี เรียงจากง่ายไปยาก',
  circuitSys: 'ระบบเซอร์กิต · แท็กสีบอกความยาก สีโฮลด์เลือกแยก', tierStart: 'เริ่มต้นที่นี่', tierFund: 'พื้นฐาน', tierTry: 'เริ่มหนัก', tierBrave: 'สายกล้า', special: 'พิเศษ', project: 'โปรเจกต์',
  wallAngle: 'มุมผนัง', wallFeature: 'ลักษณะผนัง', movement: 'การเคลื่อนไหว',
  hold_yellow: 'เหลือง', hold_green: 'เขียว', hold_blue: 'ฟ้า', hold_red: 'แดง', hold_purple: 'ม่วง', hold_pink: 'ชมพู', hold_orange: 'ส้ม', hold_black: 'ดำ', hold_white: 'ขาว',
  circ: 'แดง|แดง/ส้ม|ส้ม|ส้ม/เหลือง|เหลือง|เหลือง/เขียว|เขียว|เขียว/ฟ้า|ฟ้า|ฟ้า/ม่วง|ม่วง|ม่วง/ดำ|ดำ',
  plusOne: '+1 ครั้ง', markSent: 'ส่งแล้ว', routeT: 'เส้น', plusToast: 'บันทึก +1 ครั้งแล้ว',
  celSent: 'ส่งแล้ว!', celFlash: 'แฟลช!', celProject: 'เก็บเป็นโปรเจกต์แล้ว', celSentS: '{g} ผ่านแล้ว', celFlashS: '{g} ขึ้นรอบเดียวจบ', celProjS: 'สู้ต่อ เดี๋ยวก็ได้', celBtn: 'เยี่ยมไปต่อ', celShare: 'ดูเส้นนี้',
  boardT: 'อันดับเดือนนี้', daysLeft: 'เหลืออีก {n} วัน', pts: 'แต้ม', you: 'คุณ', tops: 'ท็อป', best: 'สูงสุด',
  editAvatar: 'แก้ Avatar', settings: 'ตั้งค่า', week: 'สัปดาห์', month: 'เดือน', year: 'ปี', all: 'ทั้งหมด',
  sTops: 'ท็อป', sFlash: 'แฟลช', sDays: 'วันที่ไปยิม', sBest: 'เกรดสูงสุด', vsLast: 'เทียบช่วงก่อน', yourStyle: 'สายไหน',
  lockMonth: 'ปลดล็อกสถิติรายเดือน', lockYear: 'ปลดล็อกสถิติรายปี', lockAll: 'ปลดล็อกสถิติทั้งหมด',
  lockSub: 'ย้อนดูพัฒนาการแบบยาวๆ เทียบเดือนต่อเดือน และดูว่าสายไหนเก่งขึ้นจริง', unlockPro: 'ปลดล็อกด้วย Kineo Pro', stickWeek: 'ดูแบบสัปดาห์ไปก่อน',
  askKineo: 'ถาม Kineo', aiSub: 'ผู้ช่วย AI · ดูจากเส้นที่คุณบันทึก', aiPh: 'ถามเรื่องการปีนได้เลย…', aiDisc: 'AI อาจตอบผิดได้ เรื่องความปลอดภัยเช็กกับสตาฟยิมเสมอ',
  aiGreet: 'หวัดดี {n}! ฉันคือ Kineo\nอยากรู้อะไรเรื่องการปีนถามมาได้เลย ฉันดูจากเส้นที่คุณบันทึกให้',
  aiLockT: 'ถาม Kineo เป็นฟีเจอร์ Pro', aiLockS: 'ให้ Kineo ดูเส้นที่คุณบันทึก แล้วบอกว่าควรฝึกอะไรต่อ ถามเรื่องปีนได้ทุกเรื่อง', later: 'ไว้ทีหลัง',
  aiQ1: 'จุดอ่อนเดือนนี้คืออะไร', aiQ2: 'เส้นไหนควรลุยต่อ', aiQ3: 'วอร์มอัพยังไงดี',
  aiFallback: 'ขอบคุณที่ถามนะ! เวอร์ชันทดสอบนี้ฉันตอบได้ดีที่สุดกับหัวข้อด้านล่างก่อน เวอร์ชันจริงจะตอบได้ทุกเรื่อง',
  aiHealth: '\n\nคุณบอกไว้ว่ามีอาการที่ต้องระวัง ถ้ารู้สึกเจ็บให้หยุดทันที และปรึกษาแพทย์หรือนักกายภาพก่อนเพิ่มความหนัก',
  switchSport: 'เปลี่ยนกีฬา', mySports: 'กีฬาของฉัน', soon: 'เร็วๆ นี้', notYet: 'ยังไม่เปิดให้ใช้', notify: 'แจ้งเตือนฉัน', notified: 'จะแจ้งให้', notifyToast: 'จะแจ้งเมื่อ{s}เปิดให้ใช้',
  sp_run: 'วิ่ง', sp_gym: 'เวทเทรนนิ่ง', sp_bike: 'ปั่นจักรยาน', sp_swim: 'ว่ายน้ำ', sp_yoga: 'โยคะ', routesLogged: 'บันทึกแล้ว {n} เส้น',
  proTag: 'ปีนให้เก่งขึ้นแบบมีข้อมูล', proB1: 'ถาม Kineo ไม่จำกัด', proB1s: 'ให้ AI ดูเส้นที่คุณบันทึก แล้วบอกว่าควรฝึกอะไรต่อ',
  proB2: 'สถิติรายเดือน รายปี และทั้งหมด', proB2s: 'ย้อนดูพัฒนาการแบบยาวๆ เทียบเดือนต่อเดือน', proB3: 'ได้ลองฟีเจอร์ Pro ใหม่ก่อนใคร', proB3s: 'เราเพิ่มเครื่องมือใหม่ให้สมาชิก Pro ก่อนเสมอ',
  choosePlan: 'เลือกแผน', yearly: 'รายปี', monthly: 'รายเดือน', ySub: 'ตกเดือนละ ฿66', mSub: 'ยกเลิกได้ทุกเมื่อ', perYear: '/ปี', perMonth: '/เดือน', trial7: 'ฟรี 7 วัน', save33: 'ประหยัด 33%',
  tlTitle: 'ทดลองใช้ทำงานยังไง', tlToday: 'วันนี้', tl1: 'ปลดล็อก Pro ทั้งหมด ยังไม่เสียเงิน', tl2: 'เราแจ้งเตือนก่อนหมดช่วงทดลอง', tl3: 'เริ่มเก็บ ฿790/ปี · ยกเลิกก่อนวันนี้ไม่เสียเงิน',
  ctaY: 'เริ่มทดลองฟรี 7 วัน', ctaM: 'สมัคร ฿99/เดือน', ctaSubY: 'ฟรี 7 วัน จากนั้น ฿790/ปี · ต่ออายุอัตโนมัติ ยกเลิกได้ทุกเมื่อ', ctaSubM: '฿99/เดือน · ต่ออายุอัตโนมัติทุกเดือน ยกเลิกได้ทุกเมื่อ', busy: 'กำลังดำเนินการ…',
  legal: 'ชำระผ่านบัญชี App Store หรือ Google Play เมื่อยืนยันการซื้อ การสมัครจะต่ออายุอัตโนมัติ เว้นแต่ยกเลิกอย่างน้อย 24 ชั่วโมงก่อนสิ้นรอบ จัดการหรือยกเลิกได้ในการตั้งค่าบัญชีของ store',
  restore: 'กู้คืนการซื้อ', restoreNone: 'ไม่พบการซื้อก่อนหน้าในบัญชีนี้', okT: 'ยินดีต้อนรับสู่ Kineo Pro', okS: 'ปลดล็อกถาม Kineo และสถิติทั้งหมดแล้ว',
  okTrial: 'ทดลองฟรีถึง {d} เราจะแจ้งเตือนก่อนเก็บเงิน', okMonth: 'ต่ออายุครั้งถัดไป {d}', okBtn: 'เริ่มใช้เลย',
  membership: 'สมาชิก', promoS: 'ปลดล็อกถาม Kineo และสถิติทั้งหมด · ทดลองฟรี 7 วัน', active: 'ใช้งานอยู่', manage: 'จัดการการสมัคร', manageToast: 'เปิดหน้าจัดการการสมัครใน store',
  stY: 'รายปี · ทดลองฟรีถึง {d} แล้วต่ออายุ ฿790/ปี', stM: 'รายเดือน · ต่ออายุ {d} · ฿99/เดือน',
  aboutMe: 'ข้อมูลของฉัน', sport: 'กีฬา', dob: 'วันเกิด', lifestyle: 'ไลฟ์สไตล์', healthInfo: 'ข้อมูลสุขภาพ', h_none: 'ไม่มี', h_saved: 'มี · บันทึกไว้', h_notShared: 'ไม่ได้ระบุ', delete: 'ลบ', hDeleted: 'ลบข้อมูลสุขภาพแล้ว',
  privacyS: 'ความเป็นส่วนตัว', pubProfile: 'โปรไฟล์สาธารณะ', pubProfileS: 'คนอื่นเห็นสถิติหลัก แผนภูมิ และเส้นที่แชร์', hideBoard: 'ซ่อนตัวจากอันดับ', hideBoardS: 'ไม่ขึ้นในลิสต์ แต่ยังเห็นอันดับตัวเอง',
  autoShare: 'แชร์เส้นใหม่ลงฟีดอัตโนมัติ', autoShareS: 'เปลี่ยนได้ทุกครั้งตอนบันทึก', appearance: 'ธีม', light: 'สว่าง', darkT: 'มืด', system: 'ตามเครื่อง',
  language: 'ภาษา', account: 'บัญชี', homeGym: 'ยิมประจำ', deleteAll: 'ลบข้อมูลทั้งหมด', deleteAsk: 'ลบข้อมูลทั้งหมด? ย้อนกลับไม่ได้', deleted: 'ลบข้อมูลทั้งหมดแล้ว', signOut: 'ออกจากระบบ',
  emailPh: 'you@email.com', emailErr: 'กรอกอีเมลให้ถูกต้อง', otpSentEmail: 'ส่งไปที่',
  report: 'รายงาน', reportT: 'รายงานโพสต์นี้', reportS: 'รายงานเพราะอะไร', reportThanks: 'ขอบคุณ เราจะตรวจสอบ',
  rp_spam: 'สแปมหรือโฆษณา', rp_harassment: 'คุกคามหรือใช้ถ้อยคำเกลียดชัง', rp_inappropriate: 'เนื้อหาไม่เหมาะสม (ลามก รุนแรง)', rp_false_info: 'ข้อมูลเท็จหรือหลอกลวง (เช่น เกรด/ยิมปลอม)', rp_other: 'อื่นๆ',
  block: 'บล็อกผู้ใช้นี้', blockT: 'บล็อก {n}?', blockS: 'คุณจะไม่เห็นโพสต์ของเขาอีก ยกเลิกบล็อกได้ในตั้งค่า', blockedToast: 'บล็อกแล้ว', unblock: 'เลิกบล็อก', blockedUsers: 'ผู้ใช้ที่บล็อก', noBlocked: 'ยังไม่มีผู้ใช้ที่บล็อก',
  filterErr: 'กรุณาเอาคำไม่เหมาะสมออก', contact: 'ติดต่อเรา', termsL: 'ข้อกำหนดการใช้งาน', privacyL: 'นโยบายความเป็นส่วนตัว', deleteAcct: 'ลบบัญชีและข้อมูลทั้งหมด', deleteAcctAsk: 'ลบบัญชีและข้อมูลทั้งหมด? ย้อนกลับไม่ได้', deleteFail: 'ลบบัญชีไม่สำเร็จ ลองอีกครั้ง', more: 'เพิ่มเติม',
  attemptsOnly: '{n} ครั้ง',
  soonToast: 'เร็วๆ นี้', linkToast: 'เปิดหน้าเว็บ (ตัวอย่าง)',
};

export const STRINGS = { en, th };

export function translate(lang: 'th' | 'en', key: Key, vars?: Record<string, string | number>) {
  let s = STRINGS[lang][key] ?? en[key] ?? key;
  if (vars) for (const k of Object.keys(vars)) s = s.replace(`{${k}}`, String(vars[k]));
  return s;
}

export function useT() {
  const lang = useApp((s) => s.settings.lang);
  return Object.assign((key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars), { lang });
}

export function circuitName(lang: 'th' | 'en', i: number) {
  if (i === 13) return STRINGS[lang].special;
  if (i === 14) return STRINGS[lang].project;
  return STRINGS[lang].circ.split('|')[i] ?? '';
}

export function timeAgo(lang: 'th' | 'en', ts: number) {
  const m = Math.max(0, Math.round((Date.now() - ts) / 60e3));
  if (m < 1) return lang === 'th' ? 'เมื่อกี้' : 'Just now';
  if (m < 60) return lang === 'th' ? `${m} นาที` : `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return lang === 'th' ? `${h} ชม.` : `${h}h`;
  const d = Math.round(h / 24);
  if (d === 1) return lang === 'th' ? 'เมื่อวาน' : 'Yesterday';
  return new Date(ts).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' });
}
