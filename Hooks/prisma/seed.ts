import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import dotenv from "dotenv";
dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const client = new PrismaClient({ adapter });

async function main() {
    // seed available triggers
    await client.availableTrigger.upsert({
        where: { id: "webhook" },
        update: {},
        create: {
            id: "webhook",
            name: "Webhook",
            image: "https://example.com/webhook.png",
        },
    });

    // seed available actions
    await client.availableAction.upsert({
        where: { id: "email" },
        update: {},
        create: {
            id: "email",
            name: "Send Email",
            image: "https://example.com/email.png",
        },
    });

    await client.availableAction.upsert({
        where: { id: "send-sol" },
        update: {},
        create: {
            id: "send-sol",
            name: "Send SOL",
            image: "https://example.com/sol.png",
        },
    });

    // seed a test user
    const user = await client.user.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            name: "Test User",
            email: "test@test.com",
            password: "password123",
        },
    });

    // seed a test zap
    const zap = await client.zap.upsert({
        where: { id: "test-zap-1" },
        update: {},
        create: {
            id: "test-zap-1",
            userId: user.id,
            triggerId: "webhook",
            trigger: {
                create: {
                    triggerId: "webhook",
                    metadata: {},
                },
            },
            actions: {
                create: [
                    {
                        actionId: "email",
                        sortingOrder: 0,
                        metadata: {
                            email: "shashankbud80@gmail.com",
                            body: "You received a webhook!",
                        },
                    },
                ],
            },
        },
    });

    console.log("Seeded successfully!");
    console.log("Zap ID:", zap.id);
    console.log("User ID:", user.id);
}

main()
    .catch(console.error)
    .finally(() => client.$disconnect());
