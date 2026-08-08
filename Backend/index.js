import dotenv from "dotenv";
import {
    Client,
    GatewayIntentBits,
    AttachmentBuilder,
} from "discord.js";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

async function generateImage(prompt) {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: prompt,
    });

    const parts = response.candidates?.[0]?.content?.parts;

    if (!parts) {
        throw new Error("No content returned from Gemini.");
    }

    for (const part of parts) {
        if (part.text) {
            console.log("Gemini:", part.text);
        }

        if (part.inlineData?.data) {
            return Buffer.from(part.inlineData.data, "base64");
        }
    }

    return null;
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

client.once("clientReady", () => {
    console.log("Bot is ready!");
});

client.on("messageCreate", async (message) => {
    if (message.author.bot) return;

    if (!message.content.startsWith("!image ")) {
        return;
    }

    const prompt = message.content.slice(7).trim();

    if (!prompt) {
        return message.reply(
            "Please provide an image prompt.\nExample: `!image a futuristic city at night`"
        );
    }

    try {
        await message.channel.sendTyping();

        const imageBuffer = await generateImage(prompt);

        if (!imageBuffer) {
            return message.reply("Gemini didn't return an image.");
        }

        const attachment = new AttachmentBuilder(imageBuffer, {
            name: "generated.png",
        });

        await message.channel.send({
            files: [attachment],
        });

    } catch (err) {
        console.error("Image generation error:", err);

        if (err?.status === 429 || err?.error?.code === 429) {
            return message.reply(
                "Gemini API quota exceeded. Please check your Gemini API billing/quota."
            );
        }

        return message.reply(
            "Something went wrong while generating the image."
        );
    }
});

client.login(process.env.DISCORD_BOT_TOKEN);