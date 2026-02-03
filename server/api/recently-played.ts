export default defineEventHandler(async (event) => {
    const session = await getUserSession(event)
    const spotifyAuth = session?.user?.spotify_auth

    if (!spotifyAuth) {
        throw createError({
            statusCode: 401,
            statusMessage: 'Autenticação Spotify não encontrada'
        })
    }

    const query = getQuery(event)
    const limit = query.limit || 50

    const response = await $fetch(`https://api.spotify.com/v1/me/player/recently-played?limit=${limit}`, {
        headers: {
            'Authorization': `Bearer ${spotifyAuth.access_token}`
        }
    })

    return response
})
