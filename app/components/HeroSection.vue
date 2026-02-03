<script setup lang="ts">
import Button from '@/components/ui/button/Button.vue'
</script>

<template>
    <div class="flex min-h-screen justify-center items-center" style="background-color: #09090b;">
        <div class="flex flex-col items-center gap-4">
            <h1 class="scroll-m-20 text-center text-4xl font-extrabold tracking-tight text-balance"
                style="color: #ffffff;">
                Your Spotify Stats
            </h1>
            <p class="scroll-m-20 text-center text-2xl tracking-tight text-balance" style="color: #a1a1aa;">
                Check spotify stats and see how you compare to other users
            </p>
            <Button class="mt-6 px-8 py-3 rounded-full font-bold transition-all hover:scale-105"
                style="background-color: #1db954; color: #ffffff;" asChild>
                <a href="/api/redirect">Login with Spotify</a>
            </Button>
        </div>
    </div>
</template>