const jwt = require('jsonwebtoken');


const SECRET_KEY = 'secret123'; 

const authenticateToken = (req, res, next) => {
    
    const authHeader = req.headers['authorization'];
    
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Токен відсутній. Увійдіть у систему.' });
    }

    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            console.error("Помилка токена:", err.message); 
            return res.status(403).json({ message: 'Токен недійсний або прострочений' });
        }

       
        req.user = user;
        next();
    });
};

module.exports = authenticateToken;