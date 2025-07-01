
import fs from 'fs/promises';
import path from 'path';

const levelsDataPath = path.join(__dirname, '../data/levels.json');
const rewardsDataPath = path.join(__dirname, '../data/level-rewards.json');

type LevelData = {
    [userId: string]: {
        xp: number;
        level: number;
    }
};

type LevelRewardData = {
    [level: string]: string; // level -> roleId
};


async function readData(): Promise<LevelData> {
    try {
        const data = await fs.readFile(levelsDataPath, 'utf-8');
        return JSON.parse(data);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            return {}; // File doesn't exist, return empty data
        }
        throw error;
    }
}

async function writeData(data: LevelData): Promise<void> {
    await fs.writeFile(levelsDataPath, JSON.stringify(data, null, 4));
}

async function readRewardsData(): Promise<LevelRewardData> {
    try {
        const data = await fs.readFile(rewardsDataPath, 'utf-8');
        return JSON.parse(data);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            await writeRewardsData({}); // Create the file if it doesn't exist
            return {};
        }
        throw error;
    }
}

async function writeRewardsData(data: LevelRewardData): Promise<void> {
    await fs.writeFile(rewardsDataPath, JSON.stringify(data, null, 4));
}

export async function addLevelReward(level: number, roleId: string): Promise<void> {
    const data = await readRewardsData();
    data[level.toString()] = roleId;
    await writeRewardsData(data);
}

export async function removeLevelReward(level: number): Promise<boolean> {
    const data = await readRewardsData();
    if (data[level.toString()]) {
        delete data[level.toString()];
        await writeRewardsData(data);
        return true;
    }
    return false;
}

export async function getRewardForLevel(level: number): Promise<string | null> {
    const data = await readRewardsData();
    return data[level.toString()] || null;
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

export async function addXp(userId: string, amount: number): Promise<{ leveledUp: boolean, oldLevel: number, newLevel: number, rewardRoleIds: string[] }> {
    const data = await readData();
    const user = data[userId] || { xp: 0, level: 0 };

    const oldLevel = user.level;
    user.xp += amount;
    const newLevel = calculateLevelForXp(user.xp);
    user.level = newLevel;

    data[userId] = user;
    await writeData(data);
    
    const rewardRoleIds: string[] = [];
    if (newLevel > oldLevel) {
        for (let i = oldLevel + 1; i <= newLevel; i++) {
            const reward = await getRewardForLevel(i);
            if (reward) {
                rewardRoleIds.push(reward);
            }
        }
    }
    
    return {
        leveledUp: newLevel > oldLevel,
        oldLevel,
        newLevel,
        rewardRoleIds
    };
}

export async function getUserRank(userId: string): Promise<number> {
    const data = await readData();
    const sortedUsers = Object.entries(data).sort(([, a], [, b]) => b.xp - a.xp);
    const rank = sortedUsers.findIndex(([id]) => id === userId) + 1;
    return rank === 0 ? Object.keys(data).length + 1 : rank; // If user not found, they are last
}
