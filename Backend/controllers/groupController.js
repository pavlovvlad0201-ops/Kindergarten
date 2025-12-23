const prisma = require('../utils/prisma');


exports.getAllGroups = async (req, res) => {
    try {
        const groups = await prisma.group.findMany({
            include: {
                educator: { select: { fullName: true, email: true } }
            }
        });
        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: 'Помилка сервера' });
    }
};


exports.createGroup = async (req, res) => {
    try {
        const { name, ageRange, educatorId } = req.body; 
        const newGroup = await prisma.group.create({
            data: {
                name,
                ageRange,
                educatorId: educatorId ? parseInt(educatorId) : null
            }
        });

        res.status(201).json({ message: 'Групу створено', group: newGroup });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка створення групи' });
    }
};


exports.assignEducator = async (req, res) => {
    const { groupId } = req.params;
    const { educatorId } = req.body;

    try {
        
        const idToSet = educatorId ? parseInt(educatorId) : null;

        const group = await prisma.group.update({
            where: { id: parseInt(groupId) },
            data: { educatorId: idToSet }
        });
        res.json({ message: 'Вихователя призначено', group });
    } catch (error) {
        console.error(error); 
        if (error.code === 'P2002') {
             return res.status(400).json({ message: 'Цей вихователь вже веде іншу групу!' });
        }
        res.status(500).json({ message: 'Помилка сервера' });
    }
};




exports.deleteGroup = async (req, res) => {
    try {
        await prisma.group.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ message: 'Групу видалено' });
    } catch (error) {
        res.status(500).json({ message: 'Помилка видалення' });
    }
};
