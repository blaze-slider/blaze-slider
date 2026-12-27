<template>
  <nav>
    <NuxtLink to="/">One</NuxtLink> <NuxtLink to="/more">More</NuxtLink>
  </nav>
  <NuxtPage />
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 300ms;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}
</style>
