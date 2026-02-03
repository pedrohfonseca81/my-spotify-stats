<script lang="ts" setup>
const headers = useRequestHeaders(['cookie']);

interface Artist {
    id: string;
    name: string;
    images: { url: string }[];
    genres: string[];
    popularity: number;
    external_urls: { spotify: string };
}

interface Track {
    explicit: boolean;
    popularity: number;
}

const { data: topArtists } = await useFetch<{ items: Artist[] }>('/api/top-artists', {
    headers,
    query: { time_range: 'short_term', limit: 10 },
    key: 'top-artists-short'
});

const { data: topTracks } = await useFetch<{ items: Track[] }>('/api/top-tracks', {
    headers,
    query: { time_range: 'short_term', limit: 50 },
    key: 'top-tracks-explicit'
});


const averagePopularity = computed(() => {
    if (!topArtists.value?.items?.length) return 0;
    const sum = topArtists.value.items.reduce((acc, artist) => acc + artist.popularity, 0);
    return Math.round(sum / topArtists.value.items.length);
});


const explicitIndex = computed(() => {
    if (!topTracks.value?.items?.length) return 0;
    const explicitCount = topTracks.value.items.filter(t => t.explicit).length;
    return Math.round((explicitCount / topTracks.value.items.length) * 100);
});

const explicitLevel = computed(() => {
    if (explicitIndex.value >= 80) return '🤬 Linguajar Pesado!';
    if (explicitIndex.value >= 60) return '😈 Boca Suja';
    if (explicitIndex.value >= 40) return '😏 Ousado';
    if (explicitIndex.value >= 20) return '😊 Moderado';
    return '😇 Família';
});

const allGenres = computed(() => {
    if (!topArtists.value?.items?.length) return [];
    const genres: Record<string, number> = {};
    topArtists.value.items.forEach(artist => {
        artist.genres.forEach(genre => {
            genres[genre] = (genres[genre] || 0) + 1;
        });
    });
    return Object.entries(genres)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([genre, count]) => ({ genre, count }));
});

const maxGenreCount = computed(() => {
    if (!allGenres.value.length) return 1;
    return Math.max(...allGenres.value.map(g => g.count));
});

const mainstreamLevel = computed(() => {
    if (averagePopularity.value >= 80) return '🌟 Super Mainstream';
    if (averagePopularity.value >= 60) return '🎵 Popular';
    if (averagePopularity.value >= 40) return '🎸 Alternativo';
    return '💎 Underground';
});


const artistPopularity = computed(() => {
    if (!topArtists.value?.items?.length) return [];
    return topArtists.value.items.slice(0, 5).map(a => ({
        name: a.name.length > 12 ? a.name.substring(0, 12) + '...' : a.name,
        popularity: a.popularity,
        image: a.images?.[0]?.url
    }));
});
</script>

<template>
    <div class="w-full">
        <div v-if="topArtists?.items?.length" class="flex flex-col gap-5">


            <div class="grid grid-cols-2 gap-4">

                <div class="rounded-2xl p-5"
                    style="background: linear-gradient(135deg, rgba(249, 115, 22, 0.2) 0%, rgba(239, 68, 68, 0.2) 100%); border: 1px solid rgba(249, 115, 22, 0.3);">
                    <div class="flex items-center gap-2 mb-3">
                        <span class="text-2xl">📊</span>
                        <span class="font-bold" style="color: #ffffff;">Popularidade</span>
                    </div>
                    <div class="text-3xl font-bold mb-1" style="color: #fb923c;">{{ averagePopularity }}%</div>
                    <div class="text-xs" style="color: #a1a1aa;">{{ mainstreamLevel }}</div>
                    <div class="w-full rounded-full h-2 mt-3" style="background-color: #27272a;">
                        <div class="h-2 rounded-full transition-all duration-500"
                            style="background: linear-gradient(90deg, #f97316 0%, #ef4444 100%);"
                            :style="{ width: `${averagePopularity}%` }"></div>
                    </div>
                </div>


                <div class="rounded-2xl p-5"
                    style="background: linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.2) 100%); border: 1px solid rgba(239, 68, 68, 0.3);">
                    <div class="flex items-center gap-2 mb-3">
                        <span class="text-2xl">🤬</span>
                        <span class="font-bold" style="color: #ffffff;">Boca Suja</span>
                    </div>
                    <div class="text-3xl font-bold mb-1" style="color: #ef4444;">{{ explicitIndex }}%</div>
                    <div class="text-xs" style="color: #a1a1aa;">{{ explicitLevel }}</div>
                    <div class="w-full rounded-full h-2 mt-3" style="background-color: #27272a;">
                        <div class="h-2 rounded-full transition-all duration-500"
                            style="background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);"
                            :style="{ width: `${explicitIndex}%` }"></div>
                    </div>
                </div>
            </div>


            <div class="rounded-2xl p-5"
                style="background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%); border: 1px solid rgba(168, 85, 247, 0.3);">
                <div class="flex items-center gap-2 mb-4">
                    <span class="text-2xl">🎭</span>
                    <span class="font-bold" style="color: #ffffff;">Gêneros Favoritos</span>
                </div>
                <div class="flex flex-col gap-3">
                    <div v-for="item in allGenres" :key="item.genre" class="flex items-center gap-3">
                        <span class="text-sm w-28 truncate" style="color: #c084fc;">{{ item.genre }}</span>
                        <div class="flex-1 rounded-full h-4" style="background-color: #27272a;">
                            <div class="h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                                style="background: linear-gradient(90deg, #a855f7 0%, #ec4899 100%);"
                                :style="{ width: `${(item.count / maxGenreCount) * 100}%` }">
                                <span class="text-xs font-bold" style="color: #000;">{{ item.count }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            <div class="rounded-2xl p-5"
                style="background: linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(20, 184, 166, 0.2) 100%); border: 1px solid rgba(34, 197, 94, 0.3);">
                <div class="flex items-center gap-2 mb-4">
                    <span class="text-2xl">🎤</span>
                    <span class="font-bold" style="color: #ffffff;">Popularidade dos Artistas</span>
                </div>
                <div class="flex items-end justify-between gap-2 h-32">
                    <div v-for="artist in artistPopularity" :key="artist.name"
                        class="flex-1 flex flex-col items-center gap-1">
                        <span class="text-xs font-bold" style="color: #4ade80;">{{ artist.popularity }}</span>
                        <div class="w-full rounded-t-lg transition-all duration-500"
                            style="background: linear-gradient(180deg, #22c55e 0%, #14b8a6 100%);"
                            :style="{ height: `${artist.popularity}%` }"></div>
                        <NuxtImg v-if="artist.image" :src="artist.image" :alt="artist.name"
                            class="w-8 h-8 rounded-full object-cover" />
                        <span class="text-xs text-center truncate w-full" style="color: #a1a1aa;">{{ artist.name
                        }}</span>
                    </div>
                </div>
            </div>

            <p class="text-center text-xs" style="color: #71717a;">
                Baseado nos seus artistas e músicas mais escutadas recentemente
            </p>
        </div>
        <div v-else class="text-center py-8" style="color: #a1a1aa;">
            <div class="animate-pulse">Analisando seu perfil...</div>
        </div>
    </div>
</template>
