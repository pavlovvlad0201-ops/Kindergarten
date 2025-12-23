const prisma = require('../utils/prisma');


exports.createChild = async (req, res) => {
    try {
       
        const { fullName, dateOfBirth, gender } = req.body; 
        const parentId = req.user.id;

        const newChild = await prisma.child.create({
            data: {
                fullName,
                dateOfBirth,
                gender, 
                parentId,
                status: 'pending' 
            }
        });

        res.status(201).json({ message: 'Заявку створено', child: newChild });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка створення заявки' });
    }
};


exports.getMyChildren = async (req, res) => {
    try {
        const children = await prisma.child.findMany({
            where: { parentId: req.user.id },
            include: { group: true } 
        });

        
        const formatted = children.map(child => ({
            ...child,
            groupName: child.group ? child.group.name : null
        }));

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка отримання дітей' });
    }
};


exports.getAllChildren = async (req, res) => {
    try {
        const children = await prisma.child.findMany({
            include: { 
                group: true,
                parent: { 
                    select: { 
                        fullName: true, 
                        email: true, 
                        phone: true,   
                        job: true,     
                        city: true,    
                        street: true 
                    } 
                } 
            }
        });

        const formatted = children.map(child => ({
            ...child,
            groupName: child.group ? child.group.name : null,
            
            parents: child.parent ? [child.parent] : [] 
        }));

        res.json(formatted);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Помилка отримання списку дітей' });
    }
};


exports.getPendingChildren = async (req, res) => {
    try {
        const children = await prisma.child.findMany({
            where: { status: 'pending' },
            include: { parent: true }
        });
        res.json(children);
    } catch (error) {
        res.status(500).json({ message: 'Помилка' });
    }
};


exports.approveChild = async (req, res) => {
    try {
        const { id } = req.params;
        const { groupId } = req.body;

        await prisma.child.update({
            where: { id: parseInt(id) },
            data: {
                status: 'active',
                groupId: parseInt(groupId)
            }
        });

        res.json({ message: 'Дитину зараховано!' });
    } catch (error) {
        res.status(500).json({ message: 'Помилка зарахування' });
    }
};


exports.updateChildGroup = async (req, res) => {
    try {
        const { id } = req.params;
        const { groupId } = req.body;

        await prisma.child.update({
            where: { id: parseInt(id) },
            data: { 
                groupId: groupId ? parseInt(groupId) : null,
                status: groupId ? 'active' : 'pending' 
            }
        });

        res.json({ message: 'Групу оновлено' });
    } catch (error) {
        res.status(500).json({ message: 'Помилка оновлення групи' });
    }
};


exports.deleteChild = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.child.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Видалено' });
    } catch (error) {
        res.status(500).json({ message: 'Помилка видалення' });
    }
};