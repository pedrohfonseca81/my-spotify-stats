<script setup lang="ts">
const { loggedIn } = useUserSession();
</script>

<template>
    <div>
        <HeroSectionLoggedIn v-if="loggedIn" />
        <HeroSection v-else />
    </div>
</template>
