const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const uploadRoutes = require('./upload.routes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// تفعيل مسارات الرفع
app.use('/api/v1/upload', uploadRoutes);

// الاتصال بقاعدة بيانات MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ متصل بـ MongoDB بنجاح'))
  .catch(err => console.error('❌ فشل الاتصال بـ MongoDB:', err));

// --- منطق Socket.IO (الدردشة) ---
io.on('connection', (socket) => {
  console.log(`🔌 مستخدم جديد متصل: ${socket.id}`);

  // 1. حدث الانضمام chat:join
  socket.on('chat:join', (data) => {
    socket.username = data.username;
    console.log(`👤 ${data.username} انضم للدردشة`);
    socket.broadcast.emit('chat:message', { 
      username: 'النظام', 
      text: `${data.username} دخل إلى غرفة الدردشة.` 
    });
  });

  // 2. حدث إرسال الرسالة chat:message
  socket.on('chat:message', (data) => {
    io.emit('chat:message', {
      username: socket.username || data.username,
      text: data.text
    });
  });

  // 3. حدث مؤشر الكتابة chat:typing
  socket.on('chat:typing', (data) => {
    socket.broadcast.emit('chat:typing', {
      username: socket.username,
      isTyping: data.isTyping
    });
  });

  // حدث الخروج المدمج
  socket.on('disconnect', () => {
    console.log(`❌ مستخدم غادر: ${socket.id}`);
    if (socket.username) {
      socket.broadcast.emit('chat:message', { 
        username: 'النظام', 
        text: `${socket.username} غادر غرفة الدردشة.` 
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 السيرفر يعمل على المنفذ ${PORT}`));