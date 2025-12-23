const express = require('express');
const { addChildWithParents, deleteChild, updateChildGroup, getAllChildren } = require('../controllers/childrenController.js');
const router = express.Router();

// Додавання дитини та інформації про батьків
router.post('/', addChildWithParents);
// Отримання списку всіх дітей
router.get('/', getAllChildren);
// Вилучення дитини
router.delete('/:id', deleteChild);
// Додати дитину до групи / Вилучити з групи / Перевести в іншу групу
router.put('/:childId/group', updateChildGroup);

module.exports = router;