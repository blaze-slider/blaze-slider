<script setup lang="ts">
defineProps<{ name: string }>()
// a component that has to wait for something
await new Promise((resolve) => setTimeout(resolve, 20))
</script>

<template>
  <div>{{ name }}</div>
</template>
