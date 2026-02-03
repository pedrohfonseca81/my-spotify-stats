<script lang="ts" setup>
const headers = useRequestHeaders(['cookie'])

interface RecentTrack {
    track: {
        id: string;
        name: string;
        artists: { name: string }[];
        album: {
            images: { url: string }[];
        };
        uri: string;
    };
    played_at: string;
}

const { data: recentTracks, status } = await useAsyncData(
    'recently-played',
    () => $fetch<{ items: RecentTrack[] }>('/api/recently-played', { headers }),
)

const nowPlaying = inject<Ref<any>>('nowPlaying');
const refreshNowPlaying = inject<() => void>('refreshNowPlaying');
const selectedDeviceId = inject<Ref<string | null>>('selectedDeviceId');

const isTrackPlaying = (trackId: string) => {
    return nowPlaying?.value?.item?.id === trackId && nowPlaying?.value?.is_playing;
};

const toggleTrack = async (track: RecentTrack['track']) => {
    try {
        if (isTrackPlaying(track.id)) {
            await $fetch('/api/pause', { method: 'POST' });
        } else {
            await $fetch('/api/play', {
                method: 'POST',
                body: {
                    uri: track.uri,
                    device_id: selectedDeviceId?.value
                }
            });
        }
        setTimeout(() => refreshNowPlaying?.(), 500);
    } catch (error) {
        console.error('Erro ao controlar playback:', error);
    }
};

const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins} min atrás`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h atrás`;
    return date.toLocaleDateString('pt-BR');
};
</script>

<template>
    <div class="flex flex-col gap-3">
        <div v-if="status === 'pending'" class="text-center py-8" style="color: #71717a;">
            Carregando...
        </div>

        <div v-else-if="recentTracks?.items" class="flex flex-col gap-2">
            <div v-for="item in recentTracks.items.slice(0, 20)" :key="item.played_at"
                class="flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.02]" :style="{
                    backgroundColor: isTrackPlaying(item.track.id) ? 'rgba(29, 185, 84, 0.15)' : '#18181b',
                    border: isTrackPlaying(item.track.id) ? '1px solid #1db954' : '1px solid #27272a'
                }">

                <img :src="item.track.album?.images?.[0]?.url" :alt="item.track.name" class="w-12 h-12 rounded-lg" />

                <div class="flex-1 min-w-0">
                    <p class="font-semibold truncate"
                        :style="{ color: isTrackPlaying(item.track.id) ? '#1db954' : '#ffffff' }">
                        {{ item.track.name }}
                    </p>
                    <p class="text-sm truncate" style="color: #a1a1aa;">
                        {{item.track.artists.map(a => a.name).join(', ')}}
                    </p>
                </div>

                <p class="text-xs" style="color: #71717a;">
                    {{ formatTime(item.played_at) }}
                </p>

                <button @click="toggleTrack(item.track)"
                    class="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    :style="{ backgroundColor: isTrackPlaying(item.track.id) ? '#1db954' : '#27272a' }">
                    <svg v-if="isTrackPlaying(item.track.id)" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="black" class="w-5 h-5">
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1db954" class="w-5 h-5">
                        <path d="M8 5v14l11-7z" />
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>
