# Learnings

บันทึกปัญหาที่เจอระหว่างสร้าง Univibe v2 — อาการ, สาเหตุ, วิธีแก้, บทเรียน

## 1. Docker CLI มีแต่ไม่มี engine
- **อาการ:** `docker compose` เป็น unknown command และ `docker info` ต่อ daemon ไม่ได้
- **สาเหตุ:** ติดตั้งแค่ `docker` CLI จาก Homebrew formula ซึ่งไม่มี Docker Engine และ Compose plugin
- **วิธีแก้:** ติดตั้ง OrbStack (`brew install --cask orbstack`) ได้ทั้ง engine, CLI และ Compose
- **บทเรียน:** client (CLI) กับ daemon (engine) เป็นคนละส่วน เช็กด้วย `docker info` ไม่ใช่แค่ `docker --version`

## 2. npm บล็อก install scripts ของ Prisma
- **อาการ:** `npm install` เตือน "3 packages have install scripts not yet covered by allowScripts"
- **สาเหตุ:** npm 11 ให้อนุมัติ lifecycle script (pre/postinstall) ก่อนรัน เพื่อกัน supply-chain attack; Prisma ใช้สคริปต์เหล่านี้โหลด engine และ generate client
- **วิธีแก้:** `npm install-scripts approve` เฉพาะ `prisma`, `@prisma/client`, `@prisma/engines` แล้ว `npm install` ใหม่
- **บทเรียน:** อนุมัติเป็นราย package ที่ตั้งใจใช้และเข้าใจว่าสคริปต์ทำอะไร ไม่เปิดให้ทุก package

## 3. npm audit แจ้ง 4 high vulnerabilities ใน Prisma CLI
- **อาการ:** `deepmerge-ts <8.0.0` (stack exhaustion) และ `effect <=3.22.0` (ReDoS) ผ่าน `prisma → @prisma/config`
- **สาเหตุ:** dependency ทางอ้อมของ Prisma CLI 6.19.3
- **ประเมินความเสี่ยง:** อยู่ใน CLI ที่ใช้ตอน migrate/generate ไม่ใช่ใน `@prisma/client` ที่รับ request; CLI อ่านแค่ไฟล์ของเรา ผู้โจมตีส่ง input เข้าไม่ได้ → ความเสี่ยงต่ำ
- **วิธีแก้:** ยังไม่แก้ เพราะ `npm audit fix --force` จะยกเป็น Prisma 7 (breaking change) — ยอมรับความเสี่ยงไว้และจะแก้ตอนอัปเกรด Prisma 7
- **บทเรียน:** ไม่รัน `audit fix --force` โดยไม่อ่าน ดูก่อนว่าช่องโหว่อยู่ใน runtime หรือ dev tooling และ input มาจากใคร

## 4. Postgres เปิดพอร์ตให้ทั้ง network
- **อาการ:** `docker compose ps` แสดง `0.0.0.0:5432->5432/tcp`
- **สาเหตุ:** `ports: "5432:5432"` ไม่ระบุ IP Docker จึงผูกกับทุก network interface ของเครื่อง
- **วิธีแก้:** เปลี่ยนเป็น `"127.0.0.1:5432:5432"` ให้รับเฉพาะ localhost
- **บทเรียน:** อ่าน output ของ `docker compose ps` ให้ครบ ทุกพอร์ตที่เปิดคือช่องทางเข้าระบบ ตอนพัฒนาเปิดแค่เท่าที่จำเป็น

## 5. Prisma `DateTime` เป็น timestamp ไม่มี time zone
- **อาการ:** `migration.sql` สร้างคอลัมน์เป็น `TIMESTAMP(3)` ไม่ใช่ `TIMESTAMPTZ`
- **สาเหตุ:** ค่า default ของ Prisma บน PostgreSQL คือ `timestamp without time zone`
- **วิธีแก้:** ใส่ `@db.Timestamptz(3)` ให้ทุก `DateTime` แล้วสร้าง migration ใหม่ `use_timestamptz` (ไม่แก้ migration เดิม)
- **บทเรียน:** อ่าน SQL ที่ ORM สร้างทุกครั้ง อย่าเชื่อว่ามันทำตามที่คิด; migration ที่รันแล้วเป็นประวัติ แก้โดยเพิ่ม migration ใหม่

## 6. shutdown handler ทำงานซ้ำหลายครั้ง
- **อาการ:** กด Ctrl+C ครั้งเดียวตอน `npm run dev` แต่ขึ้น `SIGINT received` 3 ครั้ง
- **สาเหตุ:** มีโปรเซสซ้อน 3 ชั้น (npm → node --watch → server) Terminal ส่ง SIGINT ให้ทั้งกลุ่ม และตัวกลางส่งต่อให้ลูกอีก server จึงได้สัญญาณหลายครั้ง (ยืนยันโดยรัน `node --env-file=.env src/server.js` ตรงๆ แล้วขึ้นครั้งเดียว)
- **วิธีแก้:** ใส่ flag `shuttingDown` ให้ handler ทำงานครั้งเดียว
- **บทเรียน:** signal handler ต้อง idempotent เพราะสัญญาณมาซ้ำได้เสมอ ทั้งตอนพัฒนาและใน Docker

## 7. container ออกไปเช็ก npm registry ทุกครั้งที่เริ่ม
- **อาการ:** `docker compose logs api` มี "npm notice New major version of npm available" ตอน container เริ่ม
- **สาเหตุ:** `CMD` ใช้ `npx` ซึ่งเรียก npm และ npm มี update notifier ที่ยิงไปถาม registry; `npx` ยังดาวน์โหลด package เองได้ถ้าหาในเครื่องไม่เจอ
- **วิธีแก้:** เรียก `./node_modules/.bin/prisma` ตรงๆ และตั้ง `NPM_CONFIG_UPDATE_NOTIFIER=false`
- **บทเรียน:** อ่าน log ตอนเริ่ม container ทุกบรรทัด ตอนรันจริงไม่ควรมีอะไรออกเน็ตโดยไม่จำเป็น; ลำดับบรรทัดใน Dockerfile มีผลกับ layer cache

## 8. PR ถูก merge โดยขาดไฟล์ที่แก้แล้ว
- **อาการ:** `gh pr create` เตือน "1 uncommitted change" และหลัง merge PR #3 ยังมี `M backend/docker-compose.yml` ค้างบน main
- **สาเหตุ:** แก้ `docker-compose.yml` และทดสอบผ่าน แต่ไม่ได้ `git add` ไฟล์นั้น; Docker อ่านไฟล์จากเครื่อง ไม่ได้อ่านจาก git จึงทดสอบผ่านทั้งที่ commit ไม่ครบ
- **วิธีแก้:** commit ไฟล์ที่ตกหล่นใน PR #4 ที่อ้างถึง #3 (ไม่แก้ PR เก่า)
- **บทเรียน:** รัน `git status` ก่อน push ทุกครั้ง และอ่าน warning ของ `gh` ก่อน merge

## 9. Prisma เตือนว่า config ใน package.json จะถูกเลิกใช้
- **อาการ:** `npx prisma db seed` เตือน "package.json#prisma is deprecated and will be removed in Prisma 7" และแนะนำให้อัปเดตเป็น 8.0.0-rc
- **สาเหตุ:** Prisma 6 อ่านคำสั่ง seed จาก `package.json` ส่วน Prisma 7 ขึ้นไปใช้ `prisma.config.ts`
- **วิธีแก้:** ยังไม่ย้าย จะทำพร้อมการอัปเกรด Prisma 7 (ซึ่งต้องทำอยู่แล้วเพื่อปิด npm audit ข้อ 3); ไม่อัปเกรดเป็น rc
- **บทเรียน:** deprecated ≠ พัง ให้จดเป็น tech debt และจัดกลุ่มงานที่ต้องทำพร้อมกัน แทนที่จะแก้ทีละ warning

## 10. gh pr checks --watch จบก่อน job ที่มี needs จะเริ่ม
- **อาการ:** checks เขียว 2/2 แต่ merge ไม่ได้: "base branch policy prohibits the merge"
- **สาเหตุ:** job docker มี `needs: backend` GitHub จะสร้าง check ของ docker หลัง backend ผ่านแล้วเท่านั้น `--watch` เลยเห็นแค่ 2 ตัวและจบก่อน ทำให้ merge ถูกสั่งตอน required check ยังไม่ผ่าน
- - **แก้:** รอให้ `gh pr checks` ขึ้นครบ 3 ตัว (backend, docker, frontend) แล้วค่อย merge (`--required` ของ gh แสดงไม่ครบ เชื่อไม่ได้) หรือใช้ `--auto` ให้ GitHub merge เองเมื่อ required checks ผ่าน
- **บทเรียน:** "ทุก check ที่เห็นผ่าน" ไม่เท่ากับ "ทุก check ที่ต้องผ่าน" branch protection คือด่านที่กันไว้จริง