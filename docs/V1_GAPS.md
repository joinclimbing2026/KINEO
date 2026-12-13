# Kineo v1: gap list vs v1-decisions.md (MB review, 13 ธ.ค. 2026)
สำเนาทำงาน: ไม่ได้แก้ในโฟลเดอร์แชร์ ไม่มี remote ไม่ push

## ทำแล้วในสำเนานี้ (ไม่ใช้ระบบภายนอก)
- `src/lib/flags.ts` feature flags (เปิดคืนได้): phoneOtp, pro, ai, board, sportSwitch, analytics, clips, comments, moderation
- Email OTP (ตอนนี้ปิดด้วย flag emailOtp=false ตามผู้ใช้; login เหลือ Google + Apple; demo mode ใช้ได้ทันที, Supabase `signInWithOtp({email})`), phone OTP ปิดไว้, ปุ่ม Apple แสดงเฉพาะ iOS/web, Terms/Privacy เปิด URL (placeholder)
- OTP hint 123456 แสดงเฉพาะ `__DEV__` + demo mode
- ซ่อน: leaderboard tab, ปุ่ม Ask Kineo, paywall/membership/ล็อก Pro (โปรไฟล์เหลือสัปดาห์), sport switcher, คลิป, Beta chat, hideBoard toggle
- report/block: เมนู "…" บนโพสต์คนอื่น (Report 5 เหตุผล, Block + confirm), ซ่อนโพสต์ของคนที่ block/รายงาน, หน้า Blocked users ใน Settings (mock; มีฟังก์ชัน `reportPost/blockUser/unblockUser` ใน auth.ts เรียก RPC `report_post/block_user/unblock_user` ที่ BE ต้องทำ)
- ตัวกรองเนื้อหา: `contentFilter.ts` ใช้กับชื่อเล่น + โน้ต (ลิสต์คำเริ่มต้นสั้นมาก PO ต้องรีวิว; ฝั่ง server ต้องเพิ่มด้วย)
- ข้อมูลติดต่อ/ข้อกำหนด/นโยบายใน Settings (email+URL เป็น placeholder ใน flags.ts)
- ลบบัญชี: Settings → `deleteAccount()` เรียก Edge Function `delete-account` (ของ BE; ต้อง revoke Apple token) demo mode ล้างเครื่อง
- ข้อความ TH: ระบบ V/ระบบเซอร์กิต/พิเศษ/โปรเจกต์/ครั้ง/แผนภูมิ/อันดับ

## ช่องว่างที่เหลือ (ต้องระบบภายนอก หรือยังไม่ได้ทำ)
1. Data layer ยังเป็น zustand+mock ทั้งหมด (routes, posts, cheers, gyms, profile): ต้องแยก repo interface แล้วเสียบ Supabase (ดู specs/app-structure.md) ~5-6 วัน
2. Google/Apple sign-in ยังเป็น stub (`signInWithOAuth`): ต้อง dev build + expo-apple-authentication + google-signin + ค่าตั้งใน Apple/Google ~2 วัน (ต้องมีบัญชี)
3. หน้า Profile สถิติ (SAMPLE) และการ์ดสัปดาห์ใน Home (`base=[3,4,0,2,0,3,0]`) เป็นข้อมูลปลอมฮาร์ดโค้ด: ต้องคำนวณจาก routes จริงตามกติกา gym day/สัปดาห์จันทร์/ขั้นต่ำ 5 เส้น ~1.5 วัน
4. Feed ยังไม่มี pagination/pull-to-refresh/empty/error/offline state
5. DOB ใช้พิมพ์ ค.ศ. แล้ว (ตรงที่ตัดสินใจ) แต่ยังไม่มี date picker; ฟอร์มสุขภาพ: consent มีแล้ว ต้องเก็บ timestamp ฝั่ง server
6. Settings ต้องแสดงค่าจริง เพศ/วันเกิด/ไลฟ์สไตล์ (ทำอยู่แล้วในโค้ด ตรวจแล้วดึงจาก profile) ตรวจบนเครื่องจริง
7. Push (trial reminder) ตัดออกเพราะไม่มี Pro ใน v1; analytics/crash ยังไม่ติด (ต้องเลือกเครื่องมือ + consent PDPA)
8. supabase/migrations/0001_init.sql: ผิด v1-decisions 2 จุด: (a) policy "profiles public read" เปิด SELECT ทั้งแถวโปรไฟล์ (มี dob) ต้องเปลี่ยนเป็น view/RPC `public_profile`; (b) ไม่มีตาราง reports/blocks และ RPC; ยังไม่มี leaderboard RPC (ตัดจาก v1) — BE เป็นเจ้าของ specs/schema.sql ให้ใช้อันนั้นแทน
9. supabase/functions/ask-kineo ใช้ Claude: ปิดใน v1 (flag ai=false) ถ้ากลับมาต้องเปลี่ยนเป็น Gemini และห้ามส่ง health note
10. app.json: ไม่มี `ios.usesAppleSignIn`, `ios.infoPlist` สิทธิ์, `expo-build-properties` (targetSdk 36), `expo-secure-store`, plugins Google/Apple; bundle id `com.kineo.app` เป็น placeholder; supportsTablet=false ถูกต้องแล้ว (ไม่ต้องมีภาพ iPad)
11. Session เก็บใน AsyncStorage: ควรใช้ SecureStore adapter
12. Git: "1 commit" เป็นเพียง template Expo เดิม โค้ดจริงทั้งหมด (src/, supabase/ ฯลฯ) ยัง untracked ต้อง commit ก่อนมี remote
13. สี/ฟอนต์ในแอปใช้ brand book v1 (#2265C2, Mitr+Nunito) ต่างจาก handoff เดิม (#0265C2, Plex Sans Thai) ที่ใช้ทำไอคอน/screenshot ใน store-assets ต้องทำใหม่ตาม brand ใหม่
14. ยังไม่ได้ทดสอบบน simulator/เครื่องจริง (เครื่องนี้ไม่มี) ทำแค่ typecheck + Metro bundle Android สำเร็จ

## อัปเดต: email OTP ปิด (ผู้ใช้สั่ง)
- `FLAGS.emailOtp=false`: หน้า login มีเฉพาะ Google + Apple (mock ในโหมดสาธิต) เปิดคืนได้ด้วย flag
- ต้องมีทางให้ reviewer เข้าแอป: Apple ต้องการบัญชีทดสอบ/โหมด demo; ทางเลือก = เปิดล็อกอินอีเมล+รหัสผ่านซ่อน (ยังไม่ได้ทำ ต้องให้ผู้ใช้เลือก)

## อัปเดต 13 ธ.ค. (รอบ Supabase)
- ต่อ Supabase จริงแล้ว (src/lib/remote.ts + sync.ts): profile/health, gyms, routes (สร้าง/แก้), feed + cheers, report/block/unblock, ลบบัญชี (reauth <10 นาที); ทดสอบสัญญากับบัญชี reviewer แล้ว (insert/patch/filter/cheer/profile update ผ่าน)
- release build ไม่มี env = แอปแสดงหน้า "แอปยังไม่ได้ตั้งค่า" ไม่เข้าโหมด demo (DEMO_MODE เฉพาะ __DEV__)
- Google/Apple: โหมดจริงจะไม่ปลอม session (แสดง "ยังไม่เปิดใช้งาน") จนกว่าจะตั้ง provider
- ล็อกอิน reviewer (อีเมล+รหัสผ่าน): แตะจิ้งจอกบนหน้า login 7 ครั้ง (FLAGS.reviewerLogin)
- สถิติโปรไฟล์/การ์ดสัปดาห์: คำนวณจาก routes จริง (src/lib/stats.ts โดย DEV)
- ยังเหลือ: Google/Apple sign-in จริง, strengths/weaknesses ≥5 เส้น, pull-to-refresh/error state ของ feed, analytics/crash, SecureStore, ทดสอบเครื่องจริง
