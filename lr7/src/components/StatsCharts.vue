<script setup>
import BarStatsChart from './charts/BarStatsChart.vue';
import LineStatsChart from './charts/LineStatsChart.vue';

defineProps({
  lineData: {
    type: Object,
    required: true,
  },
  barData: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <section class="charts-column" aria-label="2D графики статистики">
    <article class="panel chart-panel">
      <h2>Динамика показателей</h2>
      <div class="chart-box">
        <LineStatsChart :data="lineData" />
      </div>
    </article>

    <article class="panel chart-panel">
      <h2>Значения по периодам</h2>
      <div class="chart-box">
        <BarStatsChart :data="barData" />
      </div>
    </article>
  </section>
</template>
