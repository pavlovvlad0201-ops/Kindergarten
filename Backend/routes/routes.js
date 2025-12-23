const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const childrenRoutes = require('./childrenRoutes'); // <--- Імпорт цього файлу
const groupRoutes = require('./groupRoutes'); // Якщо є окремий для груп
const userRoutes = require('./userRoutes');   // <--- ДОДАЙ ЦЕ

router.use('/auth', authRoutes);
router.use('/children', childrenRoutes); // <--- Всі маршрути починатимуться з /api/children
router.use('/groups', groupRoutes);
router.use('/users', userRoutes);             // <--- І ЦЕ

module.exports = router;