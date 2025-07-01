# How to Get Your Discord Bot Credentials and Invite Your Bot

Follow these steps to get your `DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`, and `DISCORD_GUILD_ID` and add the bot to your server.

## 1. Create a Discord Application

1.  Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2.  Click the **"New Application"** button in the top right corner.
3.  Give your application a name (e.g., "MySphereBot") and click **"Create"**.

## 2. Get the Client ID

- On your application's page, go to the **"OAuth2" -> "General"** tab.
- You'll see your **"Client ID"**. Click the **"Copy"** button next to it.
- Paste this value into your `.env` file for `DISCORD_CLIENT_ID`.

```env
DISCORD_CLIENT_ID=...your-client-id-here...
```

## 3. Create a Bot and Get the Token

1.  In the left-hand menu, click on the **"Bot"** tab.
2.  Click the **"Add Bot"** button, and confirm by clicking **"Yes, do it!"**.
3.  Under the bot's username, you'll see a section for the **"Token"**. Click **"Reset Token"** and confirm.
    *   **Important:** Treat this token like a password! Do not share it with anyone.
4.  Click **"Copy"** to copy the token.
5.  Paste this value into your `.env` file for `DISCORD_BOT_TOKEN`.

```env
DISCORD_BOT_TOKEN=...your-bot-token-here...
```
6.  While still on the **"Bot"** tab, scroll down to the **"Privileged Gateway Intents"** section.
7.  Enable all three intents: **"PRESENCE INTENT"**, **"SERVER MEMBERS INTENT"**, and **"MESSAGE CONTENT INTENT"**. This is required for the bot to function correctly. Make sure to save your changes.

## 4. Enable Developer Mode

Before getting the Server and Channel IDs, you need to enable Developer Mode in your Discord client.

1.  Open your Discord client (either the app or in your browser).
2.  Go to your **User Settings** (the gear icon in the bottom left).
3.  Go to the **"Advanced"** tab.
4.  Enable **"Developer Mode"**.
5.  Close the settings.

## 5. Get the Guild (Server) ID

1.  Go to the server you want to add the bot to.
2.  **Right-click on the server's icon** in the server list on the left.
3.  Click **"Copy Server ID"**.
4.  Paste this value into your `.env` file for `DISCORD_GUILD_ID`.

```env
DISCORD_GUILD_ID=...your-server-id-here...
```

## 6. Get Channel IDs

The bot needs to know which channels to use for specific features. **It is recommended to create new, private channels for these.**

### A. Get the Announcement Channel ID
This is the channel where announcements sent from the web dashboard or via the `/announce` command will be posted.

1.  In your server, go to the text channel you want to use for announcements.
2.  **Right-click on the channel name** in the channel list.
3.  Click **"Copy Channel ID"**.
4.  Paste this value into your `.env` file for `DISCORD_ANNOUNCEMENT_CHANNEL_ID`.

```env
DISCORD_ANNOUNCEMENT_CHANNEL_ID=...your-channel-id-here...
```

### B. Get the Welcome Channel ID
This is the channel where the bot will post a welcome message when a new user joins.

1.  In your server, go to the text channel you want to use for welcome messages.
2.  **Right-click on the channel name**.
3.  Click **"Copy Channel ID"**.
4.  Paste this value into your `.env` file for `DISCORD_WELCOME_CHANNEL_ID`.

```env
DISCORD_WELCOME_CHANNEL_ID=...your-channel-id-here...
```

### C. Get the Moderation Log Channel ID
This is a **private** channel where moderators can see a log of all bans, kicks, mutes, warnings, and automatically deleted messages.

1.  Create a new text channel (e.g., `#mod-logs`). Make sure it is private and only visible to your moderator roles.
2.  **Right-click on the channel name**.
3.  Click **"Copy Channel ID"**.
4.  Paste this value into your `.env` file for `DISCORD_LOG_CHANNEL_ID`.

```env
DISCORD_LOG_CHANNEL_ID=...your-channel-id-here...
```

## 7. Invite the Bot to Your Server

1.  Go back to the [Discord Developer Portal](https://discord.com/developers/applications) and select your application.
2.  Go to the **"OAuth2" -> "URL Generator"** tab.
3.  In the **"Scopes"** section, check the boxes for `bot` and `applications.commands`.
4.  A new **"Bot Permissions"** section will appear below. Give your bot the permissions it needs. For all features to work, select **Administrator**. This is the simplest way to ensure all commands function correctly.
5.  Scroll down and copy the **"Generated URL"**.
6.  Paste this URL into a new browser tab and follow the prompts to add the bot to your server.

You're all set! Now you can proceed with running the `deploy-commands` and `bot` scripts.
