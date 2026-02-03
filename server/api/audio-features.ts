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
    const ids = query.ids as string

    if (!ids) {
        throw createError({
            statusCode: 400,
            statusMessage: 'IDs das músicas são obrigatórios'
        })
    }

    const response = await $fetch(`https://api.spotify.com/v1/audio-features?ids=${ids}`, {
        headers: {
            'Authorization': `Bearer ${spotifyAuth.access_token}`
        }
    })

    return response
})
