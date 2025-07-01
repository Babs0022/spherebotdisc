
import fs from 'fs/promises';
import path from 'path';

const dataPath = path.join(__dirname, '../data/levels.json');

type LevelData = {
    [userId: string]: {
        xp: number;
        level: number;
    }
};

async function readData(): Promise<LevelData> {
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

async function writeData(data: LevelData): Promise<void> {
    await fs.writeFile(dataPath, JSON.stringify(data, null, 4));
}

export function calculateXpForLevel(level: number): number {
    return Math.pow(level, 2) * 100;
}

function calculateLevelForXp(xp: number): number {
    return Math.floor(Math.sqrt(xp / 100));
}

export async function getUserData(userId: string): Promise<{ xp: number; level: number }> {
    const data = await readData();
    return data[userId] || { xp: 0, level: 0 };
}

export async function addXp(userId: string, amount: number): Promise<{ leveledUp: boolean, oldLevel: number, newLevel: number }> {
    const data = await readData();
    const user = data[userId] || { xp: 0, level: 0 };

    const oldLevel = user.level;
    user.xp += amount;
    const newLevel = calculateLevelForXp(user.xp);
    user.level = newLevel;

    data[userId] = user;
    await writeData(data);
    
    return {
        leveledUp: newLevel > oldLevel,
        oldLevel,
        newLevel
    };
}

export async function getUserRank(userId: string): Promise<number> {
    const data = await readData();
    const sortedUsers = Object.entries(data).sort(([, a], [, b]) => b.xp - a.xp);
    const rank = sortedUsers.findIndex(([id]) => id === userId) + 1;
    return rank === 0 ? Object.keys(data).length + 1 : rank; // If user not found, they are last
}
