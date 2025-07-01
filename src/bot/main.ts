
import { Client, Events, GatewayIntentBits, Collection, TextChannel, EmbedBuilder, Partials, ChannelType, Guild } from 'discord.js';
import { config } from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { moderateChatMessage } from '@/ai/flows/moderate-chat-messages';
import { defaultServerRules } from '@/bot/rules';
import { logModerationAction } from './utils/modlog';
import * as levelingService from './services/leveling-service';
import * as reactionRoleService from './services/reaction-role-service';

config();

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
    throw new Error("DISCORD_BOT_TOKEN is not defined in your .env file.");
}

// Create a new client instance
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessageReactions
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// Extend client with a commands collection
client.commands = new Collection();

const loadCommands = async () => {
    const commandsPath = path.join(__dirname, 'commands');
    if (!fs.existsSync(commandsPath)) return;
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = await import(filePath);
        const cmd = command.default;
        // Set a new item in the Collection with the key as the command name and the value as the exported module
        if (cmd && 'data' in cmd && 'execute' in cmd) {
            client.commands.set(cmd.data.name, cmd);
        } else {
            console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
        }
    }
}

// When the client is ready, run this code (only once)
client.once(Events.ClientReady, c => {
    console.log(`Ready! Logged in as ${c.user.tag}`);
});

// Listen for interactions
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);

    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
        }
    }
});

// Listen for messages for Auto-Moderation and Leveling
client.on(Events.MessageCreate, async message => {
    // Ignore messages from bots and from DMs
    if (message.author.bot || !message.guild) {
        return;
    }

    // --- Leveling System ---
    try {
        const xpToGive = Math.floor(Math.random() * 11) + 15; // Random XP between 15 and 25
        const leveledUpData = await levelingService.addXp(message.author.id, xpToGive);
        
        if (leveledUpData.leveledUp) {
            const levelUpEmbed = new EmbedBuilder()
                .setColor(0xFFD700) // Gold
                .setTitle("Level Up!")
                .setDescription(`Congratulations, ${message.author.toString()}! You have reached **Level ${leveledUpData.newLevel}**!`);
            
            // Try to send in the same channel, if fails, do nothing.
            try {
                const sentMessage = await message.channel.send({ embeds: [levelUpEmbed] });
                // Delete the message after 10 seconds
                setTimeout(() => sentMessage.delete().catch(console.error), 10000);
            } catch (e) {
                console.warn("Could not send level up message, likely missing permissions.");
            }
        }
        
        // Handle role rewards
        if (leveledUpData.rewardRoleIds.length > 0 && message.member) {
            for (const roleId of leveledUpData.rewardRoleIds) {
                try {
                    const role = await message.guild!.roles.fetch(roleId);
                    if (role && !message.member.roles.cache.has(role.id)) {
                        await message.member.roles.add(role);
                        const rewardEmbed = new EmbedBuilder()
                            .setColor(0x57F287) // Green
                            .setTitle("Role Reward!")
                            .setDescription(`🎉 You've reached a new milestone and earned the **${role.name}** role!`);
                        
                        await message.channel.send({ content: message.author.toString(), embeds: [rewardEmbed] });
                    }
                } catch (roleError) {
                    console.error(`Failed to assign level reward role ${roleId}:`, roleError);
                }
            }
        }

    } catch (error) {
        console.error("Error in leveling system:", error);
    }


    // --- Auto-Moderation ---
    try {
        const result = await moderateChatMessage({
            message: message.content,
            serverRules: defaultServerRules
        });

        if (result.violatesRules) {
            // Try to DM the user first
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor(0xED4245)
                    .setTitle('Your Message Was Removed')
                    .setDescription(`Your recent message in **${message.guild.name}** was automatically removed because it was flagged by our moderation AI.`)
                    .addFields(
                        { name: 'Your Message', value: `> ${message.content.split('\n').join('\n> ')}` },
                        { name: 'Reason', value: result.explanation }
                    )
                    .setFooter({ text: 'Please review the server rules to avoid further infractions.' })
                    .setTimestamp();
                await message.author.send({ embeds: [dmEmbed] });
            } catch (dmError) {
                console.warn(`Could not send DM to ${message.author.tag}. They may have DMs disabled.`);
            }

            // Delete the message
            await message.delete();
            console.log(`Deleted message from ${message.author.tag} for rule violation.`);

            // Log the action
            await logModerationAction(message, {
                action: 'Auto-moderation',
                target: message.author,
                reason: `**Violating Message:**\n${message.content}\n\n**AI Explanation:**\n${result.explanation}`,
                color: 0xED4245,
            });
        }

    } catch (error) {
        console.error('Error during auto-moderation:', error);
    }
});


// Listen for new members joining
client.on(Events.GuildMemberAdd, async member => {
    const welcomeChannelId = process.env.DISCORD_WELCOME_CHANNEL_ID;
    if (!welcomeChannelId) return;

    try {
        const channel = await member.guild.channels.fetch(welcomeChannelId);
        if (!(channel instanceof TextChannel)) {
            console.warn(`Welcome channel (${welcomeChannelId}) not found or is not a text channel.`);
            return;
        }

        const embed = new EmbedBuilder()
            .setColor(0x57F287) // Discord Green
            .setTitle(`Welcome to ${member.guild.name}!`)
            .setDescription(`Welcome, ${member.toString()}! We're glad you're here.\n\nPlease be sure to read the server rules. We hope you enjoy your stay!`)
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();

        await channel.send({ embeds: [embed] });
    } catch (error) {
        console.error("Failed to send welcome message:", error);
    }
});

// --- Reaction Role Listeners ---

client.on(Events.MessageReactionAdd, async (reaction, user) => {
    if (user.bot) return;

    // Handle partials
    if (reaction.partial) {
        try {
            await reaction.fetch();
        } catch (error) {
            console.error('Something went wrong when fetching the message:', error);
            return;
        }
    }
    
    const roleId = await reactionRoleService.getRoleForReaction(reaction.message.id, reaction.emoji.name!);
    if (!roleId) return;

    const guild = reaction.message.guild;
    if (!guild) return;
    
    try {
        const member = await guild.members.fetch(user.id);
        await member.roles.add(roleId);
        console.log(`Added role ${roleId} to user ${user.id}`);
    } catch (error) {
        console.error(`Could not add role for reaction:`, error);
    }
});

client.on(Events.MessageReactionRemove, async (reaction, user) => {
    if (user.bot) return;
    
    if (reaction.partial) {
        try {
            await reaction.fetch();
        } catch (error) {
            console.error('Something went wrong when fetching the message:', error);
            return;
        }
    }

    const roleId = await reactionRoleService.getRoleForReaction(reaction.message.id, reaction.emoji.name!);
    if (!roleId) return;

    const guild = reaction.message.guild;
    if (!guild) return;

    try {
        const member = await guild.members.fetch(user.id);
        await member.roles.remove(roleId);
        console.log(`Removed role ${roleId} from user ${user.id}`);
    } catch (error) {
        console.error(`Could not remove role for reaction:`, error);
    }
});

async function getGuild(): Promise<Guild | null> {
    const guildId = process.env.DISCORD_GUILD_ID;
    if (!guildId) {
        console.error("DISCORD_GUILD_ID is not set in .env file.");
        return null;
    }
    try {
        return await client.guilds.fetch(guildId);
    } catch (error) {
        console.error("Could not fetch the configured guild:", error);
        return null;
    }
}


const start = async () => {
    await loadCommands();
    // Log in to Discord with your client's token
    await client.login(token);

    // Start bot API server for web dashboard communication
    const app = express();
    const port = process.env.BOT_API_PORT || 3001;
    app.use(express.json());
    app.use(cors());

    app.post('/announce', async (req, res) => {
        const { title, message } = req.body;
        const channelId = process.env.DISCORD_ANNOUNCEMENT_CHANNEL_ID;

        if (!title || !message) {
            return res.status(400).json({ error: 'Title and message are required.' });
        }
        if (!channelId) {
            console.error('DISCORD_ANNOUNCEMENT_CHANNEL_ID is not set in .env file.');
            return res.status(500).json({ error: 'Announcement channel is not configured on the bot server.' });
        }

        try {
            const channel = await client.channels.fetch(channelId);
            if (channel instanceof TextChannel) {
                const embed = new EmbedBuilder()
                    .setTitle(title)
                    .setDescription(message)
                    .setColor(0x5865F2) // Discord Blurple
                    .setTimestamp();
                
                await channel.send({ embeds: [embed] });
                res.status(200).json({ success: true, message: "Announcement sent." });
            } else {
                res.status(404).json({ error: 'Announcement channel not found or is not a text channel.' });
            }
        } catch (error) {
            console.error('Failed to send announcement:', error);
            res.status(500).json({ error: 'An internal error occurred while trying to send the announcement.' });
        }
    });

    app.get('/api/dashboard-stats', async (req, res) => {
        const guild = await getGuild();
        if (!guild) return res.status(500).json({ error: 'Bot is not configured to a guild.' });

        const invites = await guild.invites.fetch().catch(() => new Collection());
        const totalInvites = invites.reduce((acc, invite) => acc + (invite.uses || 0), 0);

        const activeTickets = guild.channels.cache.filter(c => c.name.startsWith('ticket-') && c.type === ChannelType.GuildText).size;

        res.json({
            totalMembers: guild.memberCount,
            activeTickets,
            totalInvites,
            moderationActions: 'N/A' // This would require a database to track properly
        });
    });

    app.get('/api/invite-stats', async (req, res) => {
        const guild = await getGuild();
        if (!guild) return res.status(500).json({ error: 'Bot is not configured to a guild.' });
        
        const invites = await guild.invites.fetch().catch(() => new Collection());
        const inviteCount = new Collection<string, { username: string, invites: number }>();

        for (const invite of invites.values()) {
            if (invite.inviter) {
                const user = inviteCount.get(invite.inviter.id) || { username: invite.inviter.username, invites: 0 };
                user.invites += invite.uses || 0;
                inviteCount.set(invite.inviter.id, user);
            }
        }
        
        const totalInvites = invites.reduce((acc, invite) => acc + (invite.uses || 0), 0);
        const topInviter = inviteCount.sort((a, b) => b.invites - a.invites).first() || { username: 'N/A', invites: 0 };

        res.json({
            totalInvites,
            topInviter,
            conversionRate: 'N/A' // This is complex to calculate accurately without more data
        });
    });

    app.listen(port, () => {
        console.log(`Bot API server listening on http://localhost:${port}`);
    });
}

start();

// Add a type definition for the commands collection on the client
declare module "discord.js" {
  export interface Client {
    commands: Collection<string, any>;
  }
}
