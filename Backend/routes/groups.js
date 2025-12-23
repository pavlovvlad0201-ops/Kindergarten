const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const authenticateToken = require('../middleware/authMiddleware');

router.get('/', groupController.getAllGroups);
router.post('/', authenticateToken, groupController.createGroup);
router.put('/:groupId/educator', authenticateToken, groupController.assignEducator); // <-- НОВЕ
router.delete('/:id', authenticateToken, groupController.deleteGroup);

module.exports = router;