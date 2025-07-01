
import fs from 'fs/promises';
import path from 'path';

const dataPath = path.join(__dirname, '../data/reaction-roles.json');

type ReactionRoleData = {
    [messageId: string]: {
        [emoji: string]: string; // emoji -> roleId
    }
};

async function readData(): Promise<ReactionRoleData> {
    try {
        const data = await fs.readFile(dataPath, 'utf-8');
        return JSON.parse(data);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            return {}; // File doesn't exist, return empty data
        }
        throw error;
    }
}

async function writeData(data: ReactionRoleData): Promise<void> {
    await fs.writeFile(dataPath, JSON.stringify(data, null, 4));
}


export async function addReactionRole(messageId: string, emoji: string, roleId: string): Promise<void> {
    const data = await readData();
    if (!data[messageId]) {
        data[messageId] = {};
    }
    data[messageId][emoji] = roleId;
    await writeData(data);
}

export async function removeReactionRole(messageId: string, emoji: string): Promise<boolean> {
    const data = await readData();
    if (data[messageId] && data[messageId][emoji]) {
        delete data[messageId][emoji];
        if (Object.keys(data[messageId]).length === 0) {
            delete data[messageId];
        }
        await writeData(data);
        return true;
    }
    return false;
}

export async function getRoleForReaction(messageId: string, emoji: string): Promise<string | null> {
    const data = await readData();
    const messageRoles = data[messageId];
    if (messageRoles && messageRoles[emoji]) {
        return messageRoles[emoji];
    }
    return null;
}
