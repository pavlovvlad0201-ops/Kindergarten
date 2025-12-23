const express = require('express');
const cors = require('cors'); 
const mainRouter = require('./routes/routes');
const prisma = require('./utils/prisma');


const PORT = process.env.PORT || 3000;


const app = express();


app.use(cors());
app.use(express.json()); 


app.use('/api', mainRouter);


async function connectToDb() {
    try {
        await prisma.$connect();
        console.log('Підключення до бази даних PostgreSQL через Prisma успішне.');
    } catch (error) {
        console.error('Помилка підключення до бази даних:', error);
        
        process.exit(1);
    }
}


async function startServer() {
    
    await connectToDb();
    
    
    app.listen(PORT, () => {
        console.log(`Сервер Express запущено на порту http://localhost:${PORT}`);
    });
}


startServer();