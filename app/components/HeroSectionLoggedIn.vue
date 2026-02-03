<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const headers = useRequestHeaders(['cookie'])

const { data } = await useAsyncData(
    'user',
    (_nuxtApp, { signal }) => $fetch('/api/user', { signal, headers }),
)


const nowPlayingData = ref<any>(null);

const fetchNowPlaying = async () => {
    try {
        nowPlayingData.value = await $fetch('/api/now-playing');
    } catch {
        nowPlayingData.value = null;
    }
};

onMounted(() => {
    fetchNowPlaying();
    setInterval(fetchNowPlaying, 3000);
});


provide('nowPlaying', nowPlayingData);
provide('refreshNowPlaying', fetchNowPlaying);


const tabs = [
    { value: 'playlists', label: '🎵 Playlists' },
    { value: 'top-tracks', label: '🔥 Top Músicas' },
    { value: 'recent', label: '🕐 Recentes' },
    { value: 'time-machine', label: '⏰ Máquina do Tempo' },
    { value: 'energy', label: '⚡ Energia' }
];

const scrollX = ref(0);
const tabWidth = 140;
const containerWidth = 420;
const maxScroll = (tabs.length * tabWidth) - containerWidth;

const canScrollLeft = computed(() => scrollX.value > 0);
const canScrollRight = computed(() => scrollX.value < maxScroll);

const scrollLeft = () => {
    scrollX.value = Math.max(0, scrollX.value - tabWidth);
};

const scrollRight = () => {
    scrollX.value = Math.min(maxScroll, scrollX.value + tabWidth);
};
</script>

<template>
    <div class="flex min-h-screen justify-center py-8 px-4" style="background-color: #09090b;">
        <div class="flex flex-col items-center gap-6 w-full max-w-2xl">

            <div class="flex flex-col items-center gap-3">
                <div class="relative">
                    <NuxtImg :src="data?.images[0]?.url" alt="User Image"
                        class="w-24 h-24 rounded-full border-4 shadow-lg"
                        style="border-color: rgba(29, 185, 84, 0.5); box-shadow: 0 10px 15px -3px rgba(29, 185, 84, 0.2);" />
                    <span class="absolute bottom-0 right-0 w-6 h-6 rounded-full border-2"
                        style="background-color: #1db954; border-color: #09090b;"></span>
                </div>
                <h1 class="text-3xl font-bold" style="color: #ffffff;">
                    {{ data?.display_name }}
                </h1>
                <div class="flex items-center gap-3">
                    <DeviceSelector />
                    <a href="/api/logout" class="text-sm px-4 py-2 rounded-lg transition-all hover:opacity-80"
                        style="background-color: #27272a; color: #a1a1aa; border: 1px solid #3f3f46;">
                        Logout
                    </a>
                </div>
            </div>


            <Tabs default-value="playlists" class="w-full">

                <div class="relative flex items-center gap-2 mb-5">

                    <button @click="scrollLeft"
                        class="w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 z-10"
                        :style="{
                            opacity: canScrollLeft ? 1 : 0.3,
                            backgroundColor: canScrollLeft ? '#1db954' : '#27272a'
                        }">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                            :stroke="canScrollLeft ? '#000' : '#71717a'" stroke-width="2.5" class="w-5 h-5">
                            <path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </button>


                    <div class="flex-1 relative overflow-hidden rounded-xl" style="background-color: #18181b;">

                        <div v-if="canScrollLeft" class="absolute left-0 top-0 bottom-0 w-8 z-10 pointer-events-none"
                            style="background: linear-gradient(to right, #18181b, transparent);"></div>


                        <div v-if="canScrollRight" class="absolute right-0 top-0 bottom-0 w-8 z-10 pointer-events-none"
                            style="background: linear-gradient(to left, #18181b, transparent);"></div>


                        <TabsList class="flex gap-2 p-1.5 bg-transparent transition-transform duration-300 ease-out"
                            :style="{ transform: `translateX(-${scrollX}px)` }">
                            <TabsTrigger v-for="tab in tabs" :key="tab.value" :value="tab.value"
                                class="rounded-lg px-4 py-2.5 text-sm font-medium shrink-0 transition-all text-center"
                                style="color: #a1a1aa; background-color: transparent; width: 132px;">
                                {{ tab.label }}
                            </TabsTrigger>
                        </TabsList>
                    </div>


                    <button @click="scrollRight"
                        class="w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 z-10"
                        :style="{
                            opacity: canScrollRight ? 1 : 0.3,
                            backgroundColor: canScrollRight ? '#1db954' : '#27272a'
                        }">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                            :stroke="canScrollRight ? '#000' : '#71717a'" stroke-width="2.5" class="w-5 h-5">
                            <path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </button>
                </div>

                <TabsContent value="playlists" class="tab-content mt-0"
                    style="background-color: transparent !important;">
                    <Suspense>
                        <template #default>
                            <div class="animate-fade-in">
                                <Playlists />
                            </div>
                        </template>
                        <template #fallback>
                            <div class="flex justify-center py-12">
                                <div
                                    class="w-8 h-8 border-2 border-t-green-500 border-zinc-700 rounded-full animate-spin">
                                </div>
                            </div>
                        </template>
                    </Suspense>
                </TabsContent>

                <TabsContent value="top-tracks" class="tab-content mt-0"
                    style="background-color: transparent !important;">
                    <Suspense>
                        <template #default>
                            <div class="animate-fade-in">
                                <TopTracks />
                            </div>
                        </template>
                        <template #fallback>
                            <div class="flex justify-center py-12">
                                <div
                                    class="w-8 h-8 border-2 border-t-green-500 border-zinc-700 rounded-full animate-spin">
                                </div>
                            </div>
                        </template>
                    </Suspense>
                </TabsContent>

                <TabsContent value="recent" class="tab-content mt-0" style="background-color: transparent !important;">
                    <Suspense>
                        <template #default>
                            <div class="animate-fade-in">
                                <RecentlyPlayed />
                            </div>
                        </template>
                        <template #fallback>
                            <div class="flex justify-center py-12">
                                <div
                                    class="w-8 h-8 border-2 border-t-green-500 border-zinc-700 rounded-full animate-spin">
                                </div>
                            </div>
                        </template>
                    </Suspense>
                </TabsContent>

                <TabsContent value="time-machine" class="tab-content mt-0"
                    style="background-color: transparent !important;">
                    <Suspense>
                        <template #default>
                            <div class="animate-fade-in">
                                <TimeMachine />
                            </div>
                        </template>
                        <template #fallback>
                            <div class="flex justify-center py-12">
                                <div
                                    class="w-8 h-8 border-2 border-t-green-500 border-zinc-700 rounded-full animate-spin">
                                </div>
                            </div>
                        </template>
                    </Suspense>
                </TabsContent>

                <TabsContent value="energy" class="tab-content mt-0" style="background-color: transparent !important;">
                    <Suspense>
                        <template #default>
                            <div class="animate-fade-in">
                                <EnergyStats />
                            </div>
                        </template>
                        <template #fallback>
                            <div class="flex justify-center py-12">
                                <div
                                    class="w-8 h-8 border-2 border-t-green-500 border-zinc-700 rounded-full animate-spin">
                                </div>
                            </div>
                        </template>
                    </Suspense>
                </TabsContent>
            </Tabs>
        </div>


        <MiniPlayer />


        <StatsCard :userData="data" />
    </div>
</template>

<style scoped>
:deep([data-state="active"]) {
    background-color: #1db954 !important;
    color: #000000 !important;
    border-radius: 0.5rem !important;
}

:deep(.tabs-list) {
    background: transparent !important;
}

:deep([role="tab"]) {
    padding: 0.625rem 1rem !important;
    width: 100% !important;
    transition: all 0.2s ease-out !important;
}

:deep([role="tab"]:hover:not([data-state="active"])) {
    background-color: rgba(255, 255, 255, 0.1) !important;
}

.animate-fade-in {
    animation: fadeIn 0.3s ease-out forwards;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>