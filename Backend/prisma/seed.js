const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log(' Починаємо засівати базу даних...');

    
    const password = await bcrypt.hash('123456', 10);

    const staffMembers = [
        
        {
            email: 'olena@sadok.com',
            fullName: 'Олена Петрівна',
            role: 'educator'
        },
        
        {
            email: 'maria@sadok.com',
            fullName: 'Марія Іванівна',
            role: 'educator'
        },
        
        {
            email: 'tetiana@sadok.com',
            fullName: 'Тетяна Сергіївна',
            role: 'educator'
        },
       
        {
            email: 'natalia@sadok.com',
            fullName: 'Наталя Костянтинівна',
            role: 'educator'
        },
       
        {
            email: 'svitlana@sadok.com',
            fullName: 'Світлана Юріївна',
            role: 'educator'
        },
        
        {
            email: 'iryna@sadok.com',
            fullName: 'Ірина Володимирівна',
            role: 'educator'
        },
        
        {
            email: 'admin@sadok.com',
            fullName: 'Головний Адміністратор',
            role: 'admin'
        }
    ];

    for (const person of staffMembers) {
        
        const user = await prisma.user.upsert({
            where: { email: person.email },
            update: {},
            create: {
                email: person.email,
                fullName: person.fullName,
                password: password,
                role: person.role
            },
        });
        console.log(` Створено: ${user.fullName} (${user.role})`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });