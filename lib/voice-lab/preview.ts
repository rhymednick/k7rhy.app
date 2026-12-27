// The route and its solver remain opt-in on production builds.
export function voiceLabEnabled() {
    return process.env.NODE_ENV === 'development' || process.env.VOICE_LAB_PREVIEW === '1';
}
