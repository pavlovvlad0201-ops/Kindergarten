const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');


const SECRET_KEY = 'secret123'; 


exports.register = async (req, res) => {
    try {
        const { email, password, fullName, role, phone, job, city, street } = req.body;

        if (!email || !password || !fullName) {
            return res.status(400).json({ message: 'Заповніть обов’язкові поля!' });
        }

        
        const nameRegex = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ\s\-]+$/;
        if (!nameRegex.test(fullName)) {
            return res.status(400).json({ message: 'ПІБ має містити тільки літери!' });
        }

       
        if (phone) {
            const phoneRegex = /^[0-9\+\-\(\)\s]+$/;
            const hasLetters = /[a-zA-Zа-яА-Я]/.test(phone);
            if (!phoneRegex.test(phone) || hasLetters) {
                return res.status(400).json({ message: 'Телефон має містити тільки цифри!' });
            }
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'Такий користувач вже існує' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                role: role || 'parent',
                phone: phone || null,
                job: job || null,
                city: city || null,
                street: street || null
            }
        });

        res.status(201).json({ message: 'Реєстрація успішна! Увійдіть.', user: newUser });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка реєстрації' });
    }
};


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(400).json({ message: 'Невірний логін або пароль' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ message: 'Невірний логін або пароль' });

        
        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email }, 
            SECRET_KEY, 
            { expiresIn: '24h' }
        );

        res.json({ token, role: user.role, fullName: user.fullName });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка входу' });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });
        const { password, ...userData } = user;
        res.json(userData);
    } catch (error) {
        res.status(500).json({ message: 'Помилка сервера' });
    }
};


exports.updateProfile = async (req, res) => {
    try {
        const { phone, dateOfBirth, city, street, job } = req.body;

        if (phone) {
            const phoneRegex = /^[0-9\+\-\(\)\s]+$/;
            const hasLetters = /[a-zA-Zа-яА-Я]/.test(phone);
            if (!phoneRegex.test(phone) || hasLetters) {
                return res.status(400).json({ message: 'Телефон має містити тільки цифри!' });
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: { phone, dateOfBirth, city, street, job }
        });

        res.json({ message: 'Профіль оновлено', user: updatedUser });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка оновлення профілю' });
    }
};


exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const userId = req.user.id;

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });

        const isValid = await bcrypt.compare(oldPassword, user.password);
        if (!isValid) return res.status(400).json({ message: 'Старий пароль невірний' });

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: userId },
            data: { password: hashedNewPassword }
        });

        res.json({ message: 'Пароль успішно змінено' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка зміни пароля' });
    }
};