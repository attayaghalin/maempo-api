const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash("Admin123", 10);
    await prisma.user.upsert({
        where: { email: "attayaghalin@gmail.com" },
        update: {},
        create: {
            email: "attayaghalin@gmail.com",
            name: "Attaya Ghalin Fadilah",
            password: hashedPassword,
            role: "ADMIN"
        }
    });
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
}
).finally(async () => {
    await prisma.$disconnect();
}
)