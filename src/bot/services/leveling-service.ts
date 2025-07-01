
import { db } from '../firebase';
import { doc, getDoc, setDoc, deleteDoc, collection, query, orderBy, getDocs } from 'firebase/firestore';

type UserData = {
    xp: number;
    level: number;
};

export async function addLevelReward(level: number, roleId: string): Promise<void> {
    const rewardRef = doc(db, 'level_rewards', level.toString());
    await setDoc(rewardRef, { roleId });
}

export async function removeLevelReward(level: number): Promise<boolean> {
    const rewardRef = doc(db, 'level_rewards', level.toString());
    const rewardSnap = await getDoc(rewardRef);
    if (rewardSnap.exists()) {
        await deleteDoc(rewardRef);
        return true;
    }
    return false;
}

export async function getRewardForLevel(level: number): Promise<string | null> {
    const rewardRef = doc(db, 'level_rewards', level.toString());
    const rewardSnap = await getDoc(rewardRef);
    if (rewardSnap.exists()) {
        return rewardSnap.data().roleId;
    }
    return null;
}


export function calculateXpForLevel(level: number): number {
    return Math.pow(level, 2) * 100;
}

function calculateLevelForXp(xp: number): number {
    return Math.floor(Math.sqrt(xp / 100));
}

export async function getUserData(userId: string): Promise<UserData> {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
        return userSnap.data() as UserData;
    }
    return { xp: 0, level: 0 };
}

export async function addXp(userId: string, amount: number): Promise<{ leveledUp: boolean, oldLevel: number, newLevel: number, rewardRoleIds: string[] }> {
    const userRef = doc(db, 'users', userId);
    const user = await getUserData(userId);

    const oldLevel = user.level;
    user.xp += amount;
    const newLevel = calculateLevelForXp(user.xp);
    user.level = newLevel;

    await setDoc(userRef, user);
    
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
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('xp', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const sortedUsers = querySnapshot.docs.map(doc => doc.id);
    const rank = sortedUsers.indexOf(userId) + 1;
    
    // If user is not found, they might have 0 xp and not be in the collection yet.
    // In that case, their rank is after everyone else.
    return rank === 0 ? querySnapshot.size + 1 : rank;
}
