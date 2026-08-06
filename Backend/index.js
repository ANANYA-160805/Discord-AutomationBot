import dotenv from "dotenv";
import { Client, GatewayIntentBits } from "discord.js";

dotenv.config();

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

client.on("messageCreate", (message) => {
    const attachments = message.attachments;
   
    const isBot = message.author.bot;

    if(isBot) return;

    message.reply("Hello! I am a bot and I received your message. How can I assist you today");

    attachments.forEach((attachment) => {
        console.log(`Attachment URL: ${attachment.url}`);
    });
});

client.login(process.env.DISCORD_BOT_TOKEN);