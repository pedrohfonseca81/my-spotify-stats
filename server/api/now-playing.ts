export default defineEventHandler(async (event) => {
    const session = await getUserSession(event)
    const spotifyAuth = session?.user?.spotify_auth

    if (!spotifyAuth) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Autenticação Spotify não encontrada'
        })
    }

    try {
        const response = await $fetch('https://api.spotify.com/v1/me/player/currently-playing', {
            headers: {
                'Authorization': `Bearer ${spotifyAuth.access_token}`
            }
        })

        return response || { is_playing: false }
    } catch (error) {
        return { is_playing: false }
    }
})
