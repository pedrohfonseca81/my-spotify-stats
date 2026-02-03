<script lang="ts" setup>
const { data: topTracks } = await useTopTracks('medium_term', 10);

const nowPlaying = inject<Ref<any>>('nowPlaying');
const refreshNowPlaying = inject<() => void>('refreshNowPlaying');
const { selectedDeviceId } = useSelectedDevice();

function formatDuration(ms: number): string {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}


const isTrackPlaying = (trackId: string) => {
    if (!nowPlaying?.value?.is_playing || !nowPlaying?.value?.item?.id) return false;
    return nowPlaying.value.item.id === trackId;
};

async function toggleTrack(trackId: string) {
    try {
        if (isTrackPlaying(trackId)) {
            await $fetch('/api/pause', { method: 'POST' });
        } else {
            await $fetch('/api/play', {
                method: 'POST',
                body: {
                    uri: `spotify:track:${trackId}`,
                    device_id: selectedDeviceId.value
                }
            });
        }
        setTimeout(() => refreshNowPlaying?.(), 500);
    } catch (error) {
        console.error('Erro ao tocar:', error);
        window.open(`spotify:track:${trackId}`, '_blank');
    }
}
</script>

<template>
    <div class="w-full">
        <div v-if="topTracks?.items" class="flex flex-col gap-2">
            <div v-for="(track, index) in topTracks.items" :key="track.id"
                class="p-3 rounded-xl flex items-center gap-4 transition-all duration-200 hover:bg-zinc-800/70" :style="{
                    backgroundColor: isTrackPlaying(track.id) ? 'rgba(29, 185, 84, 0.1)' : '#18181b',
                    border: isTrackPlaying(track.id) ? '1px solid rgba(29, 185, 84, 0.3)' : '1px solid #27272a'
                }">

                <span class="font-bold w-6 text-center"
                    :style="{ color: isTrackPlaying(track.id) ? '#1db954' : '#71717a' }">
                    {{ index + 1 }}
                </span>

                <a :href="track.external_urls.spotify" target="_blank" class="flex items-center gap-4 flex-1 min-w-0">
                    <NuxtImg v-if="track.album?.images?.[0]?.url" :src="track.album.images[0].url" alt="Album cover"
                        class="rounded-lg w-12 h-12 object-cover" />
                    <div class="flex flex-col flex-1 min-w-0">
                        <span class="font-semibold truncate"
                            :style="{ color: isTrackPlaying(track.id) ? '#1db954' : '#ffffff' }">
                            {{ track.name }}
                        </span>
                        <span class="text-sm truncate" style="color: #a1a1aa;">
                            {{track.artists.map((a: any) => a.name).join(', ')}}
                        </span>
                    </div>
                </a>

                <span class="text-xs shrink-0" style="color: #71717a;">{{ formatDuration(track.duration_ms)
                }}</span>


                <button @click="toggleTrack(track.id)"
                    class="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110 shrink-0"
                    style="background-color: #1db954;" :title="isTrackPlaying(track.id) ? 'Pausar' : 'Tocar música'">

                    <svg v-if="isTrackPlaying(track.id)" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="black" class="w-5 h-5">
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>

                    <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="black"
                        class="w-5 h-5 ml-0.5">
                        <path d="M8 5v14l11-7z" />
                    </svg>
                </button>
            </div>
        </div>
        <div v-else class="text-center py-8" style="color: #a1a1aa;">
            Carregando músicas...
        </div>
    </div>
</template>
