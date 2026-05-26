<script setup>
import { Bar } from 'vue-chartjs';
import { chartOptions } from './chartSetup';

defineProps({
  data: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <Bar :data="data" :options="chartOptions" />
</template>
