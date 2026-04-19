import express from "express";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Client } from "@upstash/qstash";
import dotenv from "dotenv";
dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const client = new PrismaClient({ adapter });
const qstash = new Client({ token: process.env.QSTASH_TOKEN! });
const app = express();

app.use(express.json());

app.post("/hooks/catch/:userId/:zapId", async (req, res) => {
    const { zapId } = req.params;

    const run = await client.$transaction(async (tx) => {
        const run = await tx.zapRun.create({
            data: {
                zapId,
                metadata: req.body,
            },
        });

        await tx.zapRunOutbox.create({
            data: {
                zapRunId: run.id,
            },
        });

        return run;
    });

    await qstash.publishJSON({
        url: `${process.env.PROCESSOR_URL}/process`,
        body: { zapRunId: run.id },
    });

    res.json({ message: "webhook received" });
});

app.listen(3000, () => console.log("hooks server running on port 3000"));