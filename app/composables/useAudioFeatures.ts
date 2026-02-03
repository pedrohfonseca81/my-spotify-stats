export const useAudioFeatures = (ids: string) => {
    const headers = useRequestHeaders(['cookie'])

    return useFetch('/api/audio-features', {
        headers,
        query: { ids },
        key: `audio-features-${ids}`
    })
}
