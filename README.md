# مشروع المهمة 10

تطبيق Node.js/Express يتضمن رفع ملفات (محلي/سحابي)، MongoDB، ودردشة فورية باستخدام Socket.IO.

## التشغيل
1. تأكد من وجود ملف `.env` يحتوي على مفاتيح Cloudinary.
2. شغل المشروع باستخدام:
   ```bash
   docker-compose up --build
   "للتشغيل، يرجى إنشاء ملف .env وإضافة القيم التالية فيه: MONGODB_URI, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET 