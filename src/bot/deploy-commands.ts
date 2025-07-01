
import { REST, Routes } from 'discord.js';
import { config } from 'dotenv';
import { commands as commandModules } from './commands';

config();

const token = process.env.DISCORD_BOT_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !clientId || !guildId) {
    throw new Error("DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, or DISCORD_GUILD_ID is not defined in your .env file.");
}

const deploy = async () => {
    const commands = [];
    
    for (const command of commandModules) {
        if (command && 'data' in command) {
            commands.push(command.data.toJSON());
        }
    }

    if (commands.length === 0) {
        console.log("No commands with 'data' property found to deploy.");
        return;
    }
    
    const rest = new REST().setToken(token);

    try {
        console.log(`Started refreshing ${commands.length} application (/) commands.`);

        const data: any = await rest.put(
            Routes.applicationGuildCommands(clientId, guildId),
            { body: commands },
        );

        console.log(`Successfully reloaded ${data.length} application (/) commands.`);
    } catch (error) {
        console.error(error);
    }
};

deploy();
