
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';

const reactionRolesRef = collection(db, 'reaction_roles');

export async function addReactionRole(messageId: string, emoji: string, roleId: string): Promise<void> {
    // A robust way to handle this is to remove any existing role for the same message/emoji pair before adding.
    // This prevents duplicate entries if an admin makes a mistake.
    const q = query(reactionRolesRef, where('messageId', '==', messageId), where('emoji', '==', emoji));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        for(const docSnap of querySnapshot.docs) {
            await deleteDoc(doc(db, 'reaction_roles', docSnap.id));
        }
    }

    await addDoc(reactionRolesRef, { messageId, emoji, roleId });
}

export async function removeReactionRole(messageId: string, emoji: string): Promise<boolean> {
    const q = query(reactionRolesRef, where('messageId', '==', messageId), where('emoji', '==', emoji));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
        const docId = querySnapshot.docs[0].id;
        await deleteDoc(doc(db, 'reaction_roles', docId));
        return true;
    }
    return false;
}

export async function getRoleForReaction(messageId: string, emoji: string): Promise<string | null> {
    const q = query(reactionRolesRef, where('messageId', '==', messageId), where('emoji', '==', emoji));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data().roleId;
    }
    return null;
}
