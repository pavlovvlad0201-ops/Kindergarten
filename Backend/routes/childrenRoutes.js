const express = require('express');
const router = express.Router();
const childController = require('../controllers/childController');
const authenticateToken = require('../middleware/authMiddleware');


router.post('/', authenticateToken, childController.createChild);


router.get('/my', authenticateToken, childController.getMyChildren);


router.get('/pending', authenticateToken, childController.getPendingChildren);


router.get('/', authenticateToken, childController.getAllChildren);


router.put('/:id/approve', authenticateToken, childController.approveChild);


router.put('/:id/group', authenticateToken, childController.updateChildGroup);


router.delete('/:id', authenticateToken, childController.deleteChild);

module.exports = router;