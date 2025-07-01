
import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction, Collection } from 'discord.js';

export default {
    data: new SlashCommandBuilder()
        .setName('invites')
        .setDescription('Displays a leaderboard of the top inviters in the server.')
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply();

        const guild = interaction.guild;
        if (!guild) {
            await interaction.editReply("This command can only be used in a server.");
            return;
        }

        try {
            const invites = await guild.invites.fetch();
            const inviteCount = new Collection<string, { username: string, invites: number }>();

            for (const invite of invites.values()) {
                if (invite.inviter) {
                    const user = inviteCount.get(invite.inviter.id) || { username: invite.inviter.username, invites: 0 };
                    user.invites += invite.uses || 0;
                    inviteCount.set(invite.inviter.id, user);
                }
            }
            
            if (inviteCount.size === 0) {
                await interaction.editReply("There are no active invites in this server, or I can't see them.");
                return;
            }

            const sortedInvites = inviteCount.sort((a, b) => b.invites - a.invites).first(10);
            
            const description = sortedInvites.map((data, id, index) => {
                return `${index + 1}. **${data.username}**: ${data.invites} uses`;
            }).join('\n');

            const embed = new EmbedBuilder()
                .setTitle('Server Invite Leaderboard')
                .setDescription(description || "No one has any used invites yet.")
                .setColor(0x5865F2)
                .setTimestamp()
                .setFooter({text: "Only invites created by current members are shown."});

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error("Failed to fetch invites:", error);
            await interaction.editReply("I was unable to fetch the server invites. Make sure I have the 'Manage Server' permission.");
        }
    },
};
