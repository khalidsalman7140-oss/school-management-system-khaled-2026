const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// الصفحة الرئيسية
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'success',
    message: '✅ نظام إدارة المدرسة الذكي يعمل',
    version: '1.0.0',
    engineer: 'خالد سلمان',
    email: 'khalidsalman7140@gmail.com',
    phone: '783701365'
  });
});

// معالجة الأخطاء 404
app.use((req, res) => {
  res.status(404).json({ error: 'الصفحة غير موجودة' });
});

// معالج الأخطاء العام
app.use((err, req, res, next) => {
  console.error('❌ خطأ:', err.message);
  res.status(500).json({
    error: 'حدث خطأ في الخادم',
    message: err.message
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🏫 نظام إدارة المدرسة الذكي`);
  console.log(`✅ الخادم يعمل على: http://localhost:${PORT}\n`);
  console.log(`👨‍💼 المهندس: خالد سلمان`);
  console.log(`📧 البريد: khalidsalman7140@gmail.com`);
  console.log(`📱 الهاتف: 783701365\n`);
})