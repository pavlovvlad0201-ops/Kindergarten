const prisma = require('../utils/prisma');


exports.getAllUsers = async (req, res) => {
    try {
        
        const users = await prisma.user.findMany({
            orderBy: { id: 'desc' } // Спочатку нові
        });

        
        const safeUsers = users.map(user => {
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        });

        
        res.json(safeUsers);
    } catch (error) {
        console.error("Помилка отримання користувачів:", error);
        res.status(500).json({ message: 'Помилка сервера' });
    }
};


exports.updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { role }
        });

        res.json({ message: `Роль змінено на ${role}`, user: updatedUser });
    } catch (error) {
        console.error("Помилка зміни ролі:", error);
        res.status(500).json({ message: 'Помилка оновлення ролі' });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.user.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Користувача видалено успішно' });
    } catch (error) {
        console.error("Помилка видалення:", error);
        res.status(500).json({ message: 'Не вдалося видалити користувача (можливо, у нього є активні дані)' });
    }
};