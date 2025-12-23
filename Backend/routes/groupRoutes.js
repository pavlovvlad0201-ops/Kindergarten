const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const authenticateToken = require('../middleware/authMiddleware');

// Отримати всі групи (GET http://localhost:3000/api/groups)
// Можна дозволити без токена або з токеном. 
// Якщо треба для форми реєстрації (публічної), то прибери authenticateToken
router.get('/', groupController.getAllGroups);

// Створити групу (POST http://localhost:3000/api/groups)
router.post('/', authenticateToken, groupController.createGroup);

// Видалити групу (DELETE http://localhost:3000/api/groups/:id)
router.delete('/:id', authenticateToken, groupController.deleteGroup);
// ... інші маршрути ...
router.put('/:groupId/educator', authenticateToken, groupController.assignEducator);
module.exports = router;
