<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
  trend: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <article class="kpi-card">
    <span class="kpi-title">{{ title }}</span>
    <strong>{{ value }}</strong>
    <span class="kpi-trend">{{ trend }}</span>
  </article>
</template>
