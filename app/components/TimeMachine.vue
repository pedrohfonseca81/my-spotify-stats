<script lang="ts" setup>
const headers = useRequestHeaders(['cookie'])

interface Track {
    id: string;
    name: string;
    artists: { name: string }[];
    album: {
        images: { url: string }[];
        release_date: string;
    };
    uri: string;
}

const timeRanges = [
    { value: 'short_term', label: '🕐 Últimas 4 semanas' },
    { value: 'medium_term', label: '📅 Últimos 6 meses' },
    { value: 'long_term', label: '📆 Todo o tempo' }
];

const selectedRange = ref('medium_term');

const { data: tracks, status, refresh } = await useAsyncData(
    'time-machine-tracks',
    () => $fetch<{ items: Track[] }>('/api/top-tracks', {
        headers,
        query: { time_range: selectedRange.value, limit: 20 }
    }),
    { watch: [selectedRange] }
)

const nowPlaying = inject<Ref<any>>('nowPlaying');
const refreshNowPlaying = inject<() => void>('refreshNowPlaying');
const selectedDeviceId = inject<Ref<string | null>>('selectedDeviceId');

const isTrackPlaying = (trackId: string) => {
    return nowPlaying?.value?.item?.id === trackId && nowPlaying?.value?.is_playing;
};

const toggleTrack = async (track: Track) => {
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

const getYear = (date: string) => new Date(date).getFullYear();
</script>

<template>
    <div class="flex flex-col gap-4">

        <div class="flex gap-2 overflow-x-auto pb-2">
            <button v-for="range in timeRanges" :key="range.value" @click="selectedRange = range.value"
                class="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all" :style="{
                    backgroundColor: selectedRange === range.value ? '#1db954' : '#27272a',
                    color: selectedRange === range.value ? '#000' : '#a1a1aa'
                }">
                {{ range.label }}
            </button>
        </div>

        <div v-if="status === 'pending'" class="text-center py-8" style="color: #71717a;">
            Carregando...
        </div>

        <div v-else-if="tracks?.items" class="flex flex-col gap-2">
            <div v-for="(track, index) in tracks.items" :key="track.id"
                class="flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.02]" :style="{
                    backgroundColor: isTrackPlaying(track.id) ? 'rgba(29, 185, 84, 0.15)' : '#18181b',
                    border: isTrackPlaying(track.id) ? '1px solid #1db954' : '1px solid #27272a'
                }">

                <span class="w-6 text-center font-bold" style="color: #1db954;">
                    {{ index + 1 }}
                </span>

                <img :src="track.album?.images?.[0]?.url" :alt="track.name" class="w-12 h-12 rounded-lg" />

                <div class="flex-1 min-w-0">
                    <p class="font-semibold truncate"
                        :style="{ color: isTrackPlaying(track.id) ? '#1db954' : '#ffffff' }">
                        {{ track.name }}
                    </p>
                    <p class="text-sm truncate" style="color: #a1a1aa;">
                        {{track.artists.map(a => a.name).join(', ')}}
                    </p>
                </div>

                <span class="text-xs px-2 py-1 rounded" style="background-color: #27272a; color: #71717a;">
                    {{ getYear(track.album.release_date) }}
                </span>

                <button @click="toggleTrack(track)"
                    class="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    :style="{ backgroundColor: isTrackPlaying(track.id) ? '#1db954' : '#27272a' }">
                    <svg v-if="isTrackPlaying(track.id)" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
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
