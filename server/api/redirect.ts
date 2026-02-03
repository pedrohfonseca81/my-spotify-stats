export default defineEventHandler((event) => {
    const query = new URLSearchParams()
    query.set('client_id', process.env?.SPOTIFY_CLIENT_ID || '')
    query.set('response_type', 'code')
    query.set('redirect_uri', process.env?.SPOTIFY_REDIRECT_URI || '')
    query.set('scope', 'user-read-private user-read-email user-top-read user-library-read user-read-recently-played user-modify-playback-state user-read-playback-state streaming')

    const url = `https://accounts.spotify.com/authorize?` + query.toString()

    return sendRedirect(event, url)
})