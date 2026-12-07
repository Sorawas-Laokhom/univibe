# Learnings

บันทึกปัญหาที่เจอระหว่างสร้าง Univibe v2 — อาการ, สาเหตุ, วิธีแก้, บทเรียน

## 1. Docker CLI มีแต่ไม่มี engine
- **อาการ:** `docker compose` เป็น unknown command และ `docker info` ต่อ daemon ไม่ได้
- **สาเหตุ:** ติดตั้งแค่ `docker` CLI จาก Homebrew formula ซึ่งไม่มี Docker Engine และ Compose plugin
- **วิธีแก้:** ติดตั้ง OrbStack (`brew install --cask orbstack`) ได้ทั้ง engine, CLI และ Compose
- **บทเรียน:** client (CLI) กับ daemon (engine) เป็นคนละส่วน เช็กด้วย `docker info` ไม่ใช่แค่ `docker --version`

## 2. git ใช้ไม่ได้เพราะยังไม่ยอมรับ Xcode license
- **อาการ:** `gh auth setup-git` ล้มด้วย "You have not agreed to the Xcode license agreements"
- **สาเหตุ:** เพิ่งติดตั้ง Xcode จาก App Store ทำให้ `/usr/bin/git` (shim ของ macOS) เปลี่ยนไปใช้ git ใน Xcode ซึ่งยังไม่ได้ยอมรับ license
- **วิธีแก้:** `sudo xcodebuild -license accept`
- **บทเรียน:** error ที่ดูเหมือนมาจาก `gh` อาจมาจากเครื่องมือที่มันเรียกต่อ อ่านข้อความให้จบว่าโปรแกรมไหนล้ม

## 3. รันคำสั่ง git ผิดโฟลเดอร์
- **อาการ:** `gh repo create --source=.` ฟ้อง "current directory is not a git repository"
- **สาเหตุ:** Terminal อยู่ที่ `~` ไม่ใช่ `~/Developer/univibe` ทำให้ `.` ชี้ผิดที่
- **วิธีแก้:** `cd ~/Developer/univibe` แล้วรันใหม่ ไม่ทำตามคำแนะนำ `git init` เพราะ repo มีอยู่แล้ว
- **บทเรียน:** ดู working directory ก่อนรันคำสั่งที่ใช้ `.` และเช็กว่าคำแนะนำใน error เข้ากับสถานการณ์จริงไหม

## 4. npm บล็อก install scripts ของ Prisma
- **อาการ:** `npm install` เตือน "3 packages have install scripts not yet covered by allowScripts"
- **สาเหตุ:** npm 11 ให้อนุมัติ lifecycle script (pre/postinstall) ก่อนรัน เพื่อกัน supply-chain attack; Prisma ใช้สคริปต์เหล่านี้โหลด engine และ generate client
- **วิธีแก้:** `npm install-scripts approve` เฉพาะ `prisma`, `@prisma/client`, `@prisma/engines` แล้ว `npm install` ใหม่
- **บทเรียน:** อนุมัติเป็นราย package ที่ตั้งใจใช้และเข้าใจว่าสคริปต์ทำอะไร ไม่เปิดให้ทุก package

## 5. npm audit แจ้ง 4 high vulnerabilities ใน Prisma CLI
- **อาการ:** `deepmerge-ts <8.0.0` (stack exhaustion) และ `effect <=3.22.0` (ReDoS) ผ่าน `prisma → @prisma/config`
- **สาเหตุ:** dependency ทางอ้อมของ Prisma CLI 6.19.3
- **ประเมินความเสี่ยง:** อยู่ใน CLI ที่ใช้ตอน migrate/generate ไม่ใช่ใน `@prisma/client` ที่รับ request; CLI อ่านแค่ไฟล์ของเรา ผู้โจมตีส่ง input เข้าไม่ได้ → ความเสี่ยงต่ำ
- **วิธีแก้:** ยังไม่แก้ เพราะ `npm audit fix --force` จะยกเป็น Prisma 7 (breaking change) — ยอมรับความเสี่ยงไว้และจะแก้ตอนอัปเกรด Prisma 7
- **บทเรียน:** ไม่รัน `audit fix --force` โดยไม่อ่าน ดูก่อนว่าช่องโหว่อยู่ใน runtime หรือ dev tooling และ input มาจากใคร

## 6. Postgres เปิดพอร์ตให้ทั้ง network
- **อาการ:** `docker compose ps` แสดง `0.0.0.0:5432->5432/tcp`
- **สาเหตุ:** `ports: "5432:5432"` ไม่ระบุ IP Docker จึงผูกกับทุก network interface ของเครื่อง
- **วิธีแก้:** เปลี่ยนเป็น `"127.0.0.1:5432:5432"` ให้รับเฉพาะ localhost
- **บทเรียน:** อ่าน output ของ `docker compose ps` ให้ครบ ทุกพอร์ตที่เปิดคือช่องทางเข้าระบบ ตอนพัฒนาเปิดแค่เท่าที่จำเป็น

## 7. Prisma `DateTime` เป็น timestamp ไม่มี time zone
- **อาการ:** `migration.sql` สร้างคอลัมน์เป็น `TIMESTAMP(3)` ไม่ใช่ `TIMESTAMPTZ`
- **สาเหตุ:** ค่า default ของ Prisma บน PostgreSQL คือ `timestamp without time zone`
- **วิธีแก้:** ใส่ `@db.Timestamptz(3)` ให้ทุก `DateTime` แล้วสร้าง migration ใหม่ `use_timestamptz` (ไม่แก้ migration เดิม)
- **บทเรียน:** อ่าน SQL ที่ ORM สร้างทุกครั้ง อย่าเชื่อว่ามันทำตามที่คิด; migration ที่รันแล้วเป็นประวัติ แก้โดยเพิ่ม migration ใหม่

## 8. shutdown handler ทำงานซ้ำหลายครั้ง
- **อาการ:** กด Ctrl+C ครั้งเดียวตอน `npm run dev` แต่ขึ้น `SIGINT received` 3 ครั้ง
- **สาเหตุ:** มีโปรเซสซ้อน 3 ชั้น (npm → node --watch → server) Terminal ส่ง SIGINT ให้ทั้งกลุ่ม และตัวกลางส่งต่อให้ลูกอีก server จึงได้สัญญาณหลายครั้ง (ยืนยันโดยรัน `node --env-file=.env src/server.js` ตรงๆ แล้วขึ้นครั้งเดียว)
- **วิธีแก้:** ใส่ flag `shuttingDown` ให้ handler ทำงานครั้งเดียว
- **บทเรียน:** signal handler ต้อง idempotent เพราะสัญญาณมาซ้ำได้เสมอ ทั้งตอนพัฒนาและใน Docker