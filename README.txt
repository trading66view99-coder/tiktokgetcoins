TikTok Recharge Final v16
--------------------------
1. เปิดไฟล์ index.html เพื่อดูหน้าเว็บ (ดับเบิลคลิก หรือเปิดด้วย VS Code / Live Server)
2. แก้ไข styles.css หรือ script.js ได้ตามต้องการ
3. หากต้องการเชื่อมต่อ API ต้องตั้งค่า RAPIDAPI_KEY ใน Netlify environment
   - Deploy โฟลเดอร์นี้ไปยัง Netlify
   - ใน Netlify Site settings > Environment > Add variable:
     RAPIDAPI_KEY = 'f135804871msh61ffe40455a2158p10d340jsn95c8ba297260'
   - หลัง deploy, frontend จะเรียก endpoint:
     /.netlify/functions/tiktok-user?username=@kitiwa963
