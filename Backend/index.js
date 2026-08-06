import dotenv from "dotenv";
import { Client, GatewayIntentBits, AttachmentBuilder } from "discord.js";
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

   for (const part of response.candidates[0].content.parts) {
    if (part.text) {
        console.log(part.text);
    } else if (part.inlineData) {
        const imageData = part.inlineData.data;
        const buffer = Buffer.from(imageData, "base64");
        return buffer;
    }
}
    
}

// Create a new instance of the Discord client with the necessary intents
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

    const prompt = message.content.slice(7);

    try {
        const imageBuffer = await generateImage(prompt);

        if (!imageBuffer) {
            return message.reply("Couldn't generate an image.");
        }

        const attachment = new AttachmentBuilder(imageBuffer, {
            name: "generated.png",
        });

        await message.channel.send({ files: [attachment] });

    } catch (err) {
        console.error(err);

        if (err.status === 429) {
            return message.reply("Gemini API quota exceeded.");
        }

        return message.reply("Something went wrong.");
    }
});

client.login(process.env.DISCORD_BOT_TOKEN);