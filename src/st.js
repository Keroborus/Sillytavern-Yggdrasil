// SillyTavern context helpers.

export const ctx = () => SillyTavern.getContext();

export const save = () => ctx().saveSettingsDebounced();

// Profiles can be assigned to a character (or group) and to a single chat.
// The chat's choice wins, then the character's, then the default profile.
export function charKey() {
    const c = ctx();
    if (c.groupId) return 'group:' + c.groupId;
    const ch = c.characters?.[c.characterId];
    return ch?.avatar ? 'char:' + ch.avatar : null;
}
export function chatKey() {
    try { const id = ctx().getCurrentChatId?.() ?? ctx().chatId; return id ? 'chat:' + id : null; } catch { return null; }
}
export function charName() {
    const c = ctx();
    if (c.groupId) return c.groups?.find(g => String(g.id) === String(c.groupId))?.name || 'this group';
    return c.characters?.[c.characterId]?.name || 'this character';
}
