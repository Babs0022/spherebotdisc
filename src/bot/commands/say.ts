import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, ChannelType } from 'discord.js';
import { joinVoiceChannel, createAudioPlayer, createAudioResource, VoiceConnectionStatus, AudioPlayerStatus } from '@discordjs/voice';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { Readable } from 'stream';

export default {
    data: new SlashCommandBuilder()
        .setName('say')
        .setDescription('Converts your text to speech and plays it in your voice channel.')
        .addStringOption(option =>
            option.setName('text')
                .setDescription('The text you want the bot to say.')
                .setRequired(true))
        .setDMPermission(false),

    async execute(interaction: ChatInputCommandInteraction) {
        await interaction.deferReply({ ephemeral: true });

        const member = interaction.member as GuildMember;
        const voiceChannel = member.voice.channel;

        if (!voiceChannel || voiceChannel.type !== ChannelType.GuildVoice) {
            await interaction.editReply({ content: 'You need to be in a voice channel to use this command.' });
            return;
        }

        if (!voiceChannel.joinable) {
            await interaction.editReply({ content: 'I cannot join your voice channel. Please check my permissions.' });
            return;
        }

        const text = interaction.options.getString('text', true);

        try {
            // 1. Generate Speech
            const { audioDataUri } = await textToSpeech({ text });
            
            // 2. Prepare Audio
            const audioBase64 = audioDataUri.split(',')[1];
            const audioBuffer = Buffer.from(audioBase64, 'base64');
            const audioStream = Readable.from(audioBuffer);
            const resource = createAudioResource(audioStream);

            // 3. Join Voice Channel and Play
            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: interaction.guildId!,
                adapterCreator: interaction.guild!.voiceAdapterCreator,
            });

            const player = createAudioPlayer();
            connection.subscribe(player);
            player.play(resource);

            // 4. Handle connection state
            connection.on(VoiceConnectionStatus.Ready, () => {
                console.log('The connection has entered the Ready state - ready to play audio!');
            });

            player.on(AudioPlayerStatus.Idle, () => {
                console.log('Finished playing, disconnecting.');
                if (connection.state.status !== VoiceConnectionStatus.Destroyed) {
                    connection.destroy();
                }
            });
            
            player.on('error', error => {
                console.error(`Error in audio player: ${error.message}`);
                if (connection.state.status !== VoiceConnectionStatus.Destroyed) {
                    connection.destroy();
                }
            });

            await interaction.editReply({ content: `Now saying your message in ${voiceChannel.name}.` });

        } catch (error) {
            console.error('Error in /say command:', error);
            await interaction.editReply({ content: 'Sorry, I had trouble generating or playing the speech. Please try again later.' });
        }
    },
};
