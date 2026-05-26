<script setup>
import { storeToRefs } from 'pinia';
import StatsCharts from '../components/StatsCharts.vue';
import WebGLBars from '../components/WebGLBars.vue';
import { useStatsStore } from '../stores/stats';

const statsStore = useStatsStore();
const { loading, selectedId, hoveredBar, totalValue, lineChartData, barChartData, webglPayload } =
  storeToRefs(statsStore);
</script>

<template>
  <main class="page">
    <header class="topbar">
      <div>
        <h1>Визуализация данных в 3D</h1>
      </div>

      <div class="actions">
        <button type="button" class="secondary-button" :disabled="!selectedId" @click="statsStore.resetFilter">
          Сбросить фильтр
        </button>
        <button type="button" class="primary-button" :disabled="loading" @click="statsStore.updateData">
          {{ loading ? 'Обновление...' : 'Обновить данные' }}
        </button>
      </div>
    </header>

    <section class="summary-row" aria-label="Состояние данных">
      <article class="summary-card">
        <span>Сумма</span>
        <strong>{{ totalValue }}</strong>
      </article>
      <article class="summary-card">
        <span>Фильтр</span>
        <strong>{{ selectedId ? 'Активен' : 'Все данные' }}</strong>
      </article>
      <article class="summary-card">
        <span>Hover 3D</span>
        <strong>{{ hoveredBar ? `${hoveredBar.index + 1}: ${hoveredBar.value}` : 'Нет' }}</strong>
      </article>
    </section>

    <section class="workspace">
      <StatsCharts :line-data="lineChartData" :bar-data="barChartData" />
      <WebGLBars
        :payload="webglPayload"
        @bar-hover="statsStore.onBarHover"
        @bar-click="statsStore.onBarClick"
      />
    </section>
  </main>
</template>
