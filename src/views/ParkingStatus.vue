<script setup>
import { ref, computed } from 'vue'

const parkingData = ref([
  {
    campus: '博愛校區',
    zones: [
      { type: '機車', icon: '🛵', total: 80, occupied: 57, accessible: 5, ev: 0},
      { type: '汽車', icon: '🚗', total: 230, occupied: 218, accessible: 3, ev: 1 }
    ]
  },
  {
    campus: '天母校區',
    zones: [
      { type: '機車', icon: '🛵', total: 180, occupied: 180, accessible: 0, ev: 0 },
      { type: '汽車', icon: '🚗', total: 380, occupied: 157, accessible: 7, ev: 10 }
    ]
  }
])

const computedCampuses = computed(() => {
  return parkingData.value.map(campusItem => ({
    ...campusItem,
    zones: campusItem.zones.map(zone => {
      const available = Math.max(0, zone.total - zone.occupied)
      const ratio = zone.total > 0 ? available / zone.total : 0

      let statusText = '車位充裕'
      let statusClass = 'plenty'

      if (available === 0) {
        statusText = '車位額滿'
        statusClass = 'full'
      } else if (ratio <= 0.12 || available <= 15) {
        statusText = '即將額滿'
        statusClass = 'warning'
      }

      return {
        ...zone,
        available,
        statusText,
        statusClass
      }
    })
  }))
})

// 產生隨機整數
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomizeParking() {
  parkingData.value.forEach(campus => {
    campus.zones.forEach(zone => {
      const nextOccupied = randInt(0, zone.total)
      zone.occupied = nextOccupied

      const remaining = zone.total - nextOccupied
      zone.accessible = randInt(0, Math.min(8, remaining))
      zone.ev = randInt(0, Math.min(12, Math.max(0, remaining - zone.accessible)))
    })
  })
}
</script>

<template>
  <section class="parking-container">
    <div class="page-header">
      <h1>車位資訊</h1>
      <button class="random-btn" @click="randomizeParking">🔄️隨機展示變動車位</button>
    </div>
    <hr>

    <div class="campus-grid">
      <div
      v-for="campus in computedCampuses"
      :key="campus.campus"
      class="campus-panel"
      >
      <h2 class="campus-title">{{ campus.campus }}</h2>
      <div class="zone-grid">
        <div
        v-for="zone in campus.zones"
        :key="zone.type"
        class="zone-box"
        >
          <div class="zone-header">
            <span class="zone-label">{{ zone.icon }} {{ zone.type }}</span>
            <span class="status-badge" :class="zone.statusClass">{{ zone.statusText }}</span>
          </div>

          <ul class="information-list">
            <li>總車位數：{{ zone.total }} 個</li>
            <li>已停放：{{ zone.occupied }} 個</li>
            <li>剩餘車位：{{ zone.available }} 個</li>
            <li>身心障礙車位：{{ zone.accessible }} 個</li>
            <li>電動車車位：{{ zone.ev }} 個</li>
          </ul>
        </div>
      </div>
      </div>

    </div>
  </section>

</template>

<style scoped>
.parking-container {
  max-width: 960px;
  margin: 0 auto;
  padding: 7px 20px;
  color: #111111;
}

.page-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.page-header h1 {
  margin: 0 0 10px;
}

.random-btn {
  padding: 6px 12px;
  margin-right: 4px;
  border-radius: 50px;
  background-color: #f3e6be;
  border: 1px solid #d8c28a;
  font-size: 13px;
  font-weight: 700;
  color: #111111;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
}

.random-btn:hover {
  background-color: #f3d68b;
}

.random-btn:active {
  transform: scale(0.97);
}

.campus-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.campus-panel {
  background-color: #ffffff;
  border: 1px solid #e4dfd2;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.campus-title {
  margin: 0 0 16px;
  padding: 10px 14px;
  background-color: #fae5b0;
  border-radius: 10px;
  text-align: center;
  font-size: 20px;
  font-weight: 700;
}

.zone-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.zone-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid #e6e1d3;
}

.zone-label {
  font-size: 17px;
  font-weight: 700;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 700;
}

.status-badge.plenty {
  background-color: #9be89d;
  color: #111111;
}

.status-badge.warning {
  background-color: #fae5b0;
  color: #111111;
}

.status-badge.full {
  background-color: #ff8585;
  color: #111111;
}

.information-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  line-height: 1.4;
}

@media (max-width: 710px) {
  .parking-container {
    padding: 10px 16px 28px;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .random-btn {
    white-space: nowrap;
  }

  .campus-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .campus-panel {
    padding: 16px;
  }

  .information-list {
    text-align: center;
  }
}
</style>