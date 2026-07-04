const express = require('express');
const router = express.Router();
const upload = require('./upload.middleware');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const Image = require('./image.model'); // استيراد نموذج قاعدة البيانات

// إعداد ربط Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// 1. جلب جميع الصور المخزنة في القاعدة
router.get('/', async (req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. الرفع المحلي (Local Upload)
router.post('/local', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'الرجاء اختيار ملف' });

  try {
    const newImage = new Image({
      filename: req.file.filename,
      path: req.file.path
    });
    await newImage.save();

    res.json({
      message: 'تم الرفع محلياً وحفظ البيانات بنجاح!',
      data: newImage
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. الرفع السحابي (Cloudinary)
router.post('/cloud', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'الرجاء اختيار ملف' });
  
  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'express_task10'
    });
    
    // حذف الملف المؤقت محلياً
    fs.unlinkSync(req.file.path);
    
    const newImage = new Image({
      filename: req.file.filename,
      url: result.secure_url
    });
    await newImage.save();

    res.json({
      message: 'تم الرفع للسحابة وحفظ البيانات بنجاح!',
      data: newImage
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;