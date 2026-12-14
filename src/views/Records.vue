<script setup>
import { ref, computed, onMounted} from 'vue'

const mockData = [
  {
    id: 'A0001',
    campus: '博愛校區',
    department: '資訊科學系',
    applicantName: '李小春',
    applicantEmail: 'u11316010@go.utaipei.edu.tw',
    eventName: '貴賓參訪',
    applyDate: '2026-10-20',
    eventDate: '2026-11-01',
    supervisorName: '林美麗',
    supervisorEmail: '123@go.utaipei.edu.tw',
    notes: '',
    status: '審核通過',
    guests: [
      { plate: 'ABC-1234', name: '王小明', phone: '0912-345-678', startTime: '10:00', endTime: '12:00' }
    ]
  },
  {
    id: 'A0002',
    campus: '博愛校區',
    department: '總務處',
    applicantName: '王大明',
    applicantEmail: 'wang@utaipei.edu.tw',
    eventName: '貴賓參訪',
    applyDate: '2026-10-20',
    eventDate: '2026-11-01',
    supervisorName: '張主任',
    supervisorEmail: 'chang@utaipei.edu.tw',
    notes: '兩台車會同時抵達',
    status: '審核中',
    guests: [
      { plate: 'ABC-1234', name: '王小明', phone: '0912-345-678', startTime: '10:00', endTime: '12:00' },
      { plate: 'DEF-5671', name: '陳大文', phone: '0922-888-999', startTime: '10:00', endTime: '12:00' }
    ]
  },
  {
    id: 'B0001',
    campus: '天母校區',
    department: '計算機中心',
    applicantName: '陳大海',
    applicantEmail: 'chen@utaipei.edu.tw',
    eventName: '設備維護',
    applyDate: '2026-10-20',
    eventDate: '2026-11-01',
    supervisorName: '趙組長',
    supervisorEmail: 'zhao@utaipei.edu.tw',
    notes: '',
    status: '已駁回',
    guests: [
      { plate: 'ABC-1234', name: '王小明', phone: '0912-345-678', startTime: '10:00', endTime: '12:00' }
    ]
  },
  {
    id: 'B0002',
    campus: '博愛校區',
    department: '總務處',
    applicantName: '王大明',
    applicantEmail: 'wang@utaipei.edu.tw',
    eventName: '貴賓參訪',
    applyDate: '2026-10-20',
    eventDate: '2026-11-01',
    supervisorName: '張主任',
    supervisorEmail: 'chang@utaipei.edu.tw',
    notes: '兩台車會同時抵達',
    status: '審核中',
    guests: [
      { plate: 'ABC-1234', name: '王小明', phone: '0912-345-678', startTime: '10:00', endTime: '12:00' },
      { plate: 'DEF-5671', name: '陳大文', phone: '0922-888-999', startTime: '10:00', endTime: '12:00' },
      { plate: 'DEF-5671', name: '洪阿明你好阿阿阿阿阿阿阿', phone: '0922-888-999', startTime: '10:00', endTime: '12:00' },
      { plate: 'DEF-5671', name: '許曉春', phone: '0922-888-999', startTime: '10:00', endTime: '12:00' }
    ]
  }
]

const records = ref([])

onMounted(() => {
  // saved 是剛剛在申請頁面填的資料
  const saved = JSON.parse(localStorage.getItem('parking_records') || '[]')

  // 剛剛申請的資料跟假資料都倒出來
  records.value = [...saved, ...mockData]
})

const currentFilter = ref('全部')
const filterOptions = ['全部', '審核通過', '審核中', '已駁回']

// computed 是會自動更新的過濾器
const filterRecords = computed(() => {
  if(currentFilter.value === '全部') return records.value
  return records.value.filter(item => item.status === currentFilter.value)
})

// 詳細資訊彈窗
const selectedRecord = ref(null)
function openDetail(item) {
  selectedRecord.value = item
}

// 刪除確認彈窗
const recordToDelete = ref(null)
function askDelete(item) {
  recordToDelete.value = item
}

function confirmDelete() {
  if(!recordToDelete.value) return
  const targetId = recordToDelete.value.id

  // 從現在的 records 濾掉這筆 data
  records.value = records.value.filter(item => item.id !== targetId)

  const saved = JSON.parse(localStorage.getItem('parking_records') || '[]')
  const updatedSaved = saved.filter(item => item.id !== targetId)
  localStorage.setItem('parking_records', JSON.stringify(updatedSaved))

  recordToDelete.value = null

}
</script>

<template>
  <div class="records-container">
    <div class="header">
      <h1>申請紀錄</h1>
      <div class="filter-box">
        <span>申請狀態</span>
        <button
          v-for="status in filterOptions"
          :key="status"
          class="filter-btn"
          :class="[status, { active: currentFilter === status}]"
          @click="currentFilter = status"
        >
      {{ status }}
      </button>
      </div>
    </div>

    <div class="table-wrapper">
      <table class="records-table">
        <thead>
          <tr>
            <th>申請編號</th>
            <th>申請單位</th>
            <th>活動名稱</th>
            <th>申請日期</th>
            <th>活動時間</th>
            <th>車牌</th>
            <th>狀態</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filterRecords" :key="item.id">
            <td class="bold"> {{ item.id }}</td>
            <td>{{ item.department }}</td>
            <td>{{ item.eventName }}</td>
            <td class="bold">{{ item.applyDate }}</td>
            <td class="bold">
              <div>{{ item.eventDate }}</div>
              <div v-if="item.guests[0]?.startTime">
                {{ item.guests[0].startTime }}~{{ item.guests[0].endTime }}
              </div>
            </td>

            <td>
              <div v-for="(g, idx) in item.guests" :key="idx" class="guest-item">
                <div class="bold">{{ g.plate }}</div>
                <div>{{ g.name }}</div>
              </div>
            </td>

            <td>
              <span class="status-box" :class="item.status">{{ item.status }}</span>
            </td>

            <td class="action-box">
              <button class="action-btn" @click="openDetail(item)">【查看】</button>
              <button class="action-btn" @click="askDelete(item)">【刪除】</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 詳細資訊彈窗 -->
  <div v-if="selectedRecord" class="modal" @click.self="selectedRecord = null">
    <div class="modal-box">
      <div class="modal-header">詳細資訊</div>
      <div class="modal-body">
        <div class="detail-grid">
          <div class="detail-row">
            <span>申請編號</span>
            <div class="detail-information">{{ selectedRecord.id }}</div>
          </div>

          <div class="detail-row">
            <span>申請人姓名</span>
            <div class="detail-information">{{ selectedRecord.applicantName }}</div>
          </div>

          <div class="detail-row">
            <span>申請人信箱</span>
            <div class="detail-information">{{ selectedRecord.applicantEmail }}</div>
          </div>

          <div class="detail-row">
            <span>申請日期</span>
            <div class="detail-information">{{ selectedRecord.applyDate }}</div>
          </div>

          <div class="detail-row">
            <span>活動日期</span>
            <div class="detail-information">{{ selectedRecord.eventDate }} {{ selectedRecord.guests[0]?.startTime }}-{{ selectedRecord.guests[0]?.endTime }}</div>
          </div>
          
          <div class="detail-row">
            <span>活動名稱</span>
            <div class="detail-information">{{ selectedRecord.eventName }}</div>
          </div>

          <div class="detail-row">
            <span>申請單位</span>
            <div class="detail-information">{{ selectedRecord.department }}</div>
          </div>

          <div class="detail-row">
            <span>單位主管</span>
            <div class="detail-information">{{ selectedRecord.supervisorName }}</div>
          </div>

          <div class="detail-row">
            <span>主管信箱</span>
            <div class="detail-information">{{ selectedRecord.supervisorEmail }}</div>
          </div>

          <div class="detail-row">
            <span>備註</span>
            <div class="detail-information">{{ selectedRecord.notes || '無' }}</div>
          </div>

          <div class="detail-row">
            <span>狀態</span>
            <div class="detail-information">{{ selectedRecord.status }}</div>
          </div>
        </div>

        <div class="detail-guests-title">貴賓名單</div>
        <div class="detail-guests-box">
          <div v-for="(g, i) in selectedRecord.guests" :key="i">
            <span class="bold">{{ g.plate }}</span> {{ g.name }}
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn" @click="selectedRecord = null">關閉</button>
        </div>
      </div>
    </div>
  </div>


  <!-- 刪除確認視窗 -->
   <div v-if="recordToDelete" class="modal" @click.self="recordToDelete = null">
    <div class="modal-box delete-modal">
      <div class="modal-header">刪除申請</div>
      <div class="modal-body delete-body">
        <p class="confirm-text">確定刪除「{{ recordToDelete.id }}」此項申請？</p>
        <div class="modal-footer">
          <button class="btn-gray" @click="recordToDelete = null">取消</button>
          <button class="btn-red" @click="confirmDelete">確認</button>
        </div>
      </div>
    </div>
  </div>

</template>

<style scoped>
.records-container {
  max-width: 960px;
  margin: 0 auto;
  padding: 7px 20px;
}

.header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 20px;
}

h1 {
  margin: 0;
  line-height: 1.2; 
}

.filter-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: #e6e6e6;
  padding: 8px 16px;
  border-radius: 12px;
  font-weight: 700;
}

.filter-btn {
  border: 2px solid transparent;
  border-radius: 50px;
  padding: 4px 16px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  background-color: #ffffff;
  transition: transform 0.15s ease;
}

.filter-btn:hover {
  transform: translateY(-1px);
}

.filter-btn.active {
  border-color: #000000;
}

.filter-btn.審核通過, .status-box.審核通過 {
  background-color: #9be89d;
}

.filter-btn.審核中, .status-box.審核中 {
  background-color: #a8d5ff;
}

.filter-btn.已駁回, .status-box.已駁回 {
  background-color: #ff8585;
}

.table-wrapper {
  background-color: #ffffff;
  border-radius: 16px;
  overflow: hidden; /* 讓表頭的圓角不會被切掉 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.records-table {
  width: 100%;
  border-collapse: collapse; /* 儲存格之間本來會有邊框，加上這個可以讓它不見 */
  text-align: center;
}

.records-table thead {
  background-color: #fae5b0;
}

.records-table th {
  padding: 14px 10px; /* 撐開表頭的空間 */
  font-size: 16px;
  font-weight: 700;
}

.records-table td {
  padding: 16px 10px;
  border-bottom: 1px solid #e0e0e0;
  font-size: 15px;
}

.bold {
  font-weight: 600;
}

.guest-item {
  margin-bottom: 6px;
}

.guest-item:last-child {
  margin-bottom: 0;
}

.status-box {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 700;
}

.action-box {
  align-items: center;
}

.action-btn {
  display: block;
  margin: 4px auto;
  background: none;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 6px;
}

.action-btn:hover {
  text-decoration: none;
  background-color: #f0f0f0;
  border-radius: 5px;
  padding: 2px;
}

.modal {
  position: fixed;
  inset: 0; /* 布滿整個螢幕 */
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-box {
  background-color: #ffffff;
  width: 520px;
  max-width: 92vw;
  max-height: 85vh; 
  overflow-y: auto; 
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.delete-modal {
  width: 380px;
}

.modal-header {
  background-color: #cfa028;
  color: #111111;
  text-align: center;
  font-size: 18px;
  font-weight: 700;
  padding: 8px; 
}

.modal-body {
  padding: 14px 22px;
}

.delete-body {
  text-align: center;
  padding: 22px 20px;
}

.detail-grid {
  display: grid;
  gap: 8px 16px;
  grid-template-columns: 1fr 1fr;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}

.detail-row span {
  white-space: nowrap; 
}

.detail-information {
  flex: 1; /* 自動撐滿，變成長條狀 */
  background-color: #e6e6e6;
  border-radius: 50px;
  padding: 3px 10px; 
  font-size: 13px;
  text-align: left;
  min-height: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.detail-guests-title {
  font-size: 14px;
  font-weight: 700;
  margin: 10px 0 4px;
}

.detail-guests-box {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px 12px;
  background-color: #e6e6e6;
  border-radius: 12px;
  padding: 8px 14px;
  min-height: 50px;
  font-size: 14px;
}

.confirm-text {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 18px;
}

.modal-footer {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 12px;
}

.btn, .btn-gray, .btn-red {
  border: none;
  border-radius: 50px;
  padding: 6px 26px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.btn, .btn-gray {
  background-color: #cccccc;
}
.btn:hover, .btn-gray:hover {
  background-color: #bdbdbd;
}

.btn-red {
  background-color: #ff8585;
}
.btn-red:hover {
  background-color: #ff6b6b;
}

@media (max-width: 840px) {
  .table-wrapper {
    overflow-x: auto;
  }

  .records-table {
    min-width: 720px;
  }

  .records-table th,
  .records-table td {
    padding: 12px 8px;
    font-size: 14px;
    white-space: nowrap;
  }
}

@media (max-width: 680px) {
  .records-container {
    padding: 10px 14px 28px;
  }

  h1 {
    font-size: 24px;
  }

  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .filter-box {
    width: fit-content;
    max-width: 100%;
    box-sizing: border-box;
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px 12px;
    font-size: 14px;
  }

  .filter-btn {
    padding: 4px 12px;
    font-size: 13px;
  }

  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }

  .detail-information {
    min-width: 0;
    border-radius: 14px;
    white-space: normal;
    word-break: break-word;
  }

  .detail-guests-box {
    grid-template-columns: minmax(0, 1fr);
  }

  .modal-body {
    padding: 14px 16px;
  }

  .delete-body {
    padding: 20px 16px;
  }

  .confirm-text {
    font-size: 16px;
  }
}

/* 要加這些是因為 "已駁回" 會掉下去一行 */
@media (max-width: 480px) {
  .filter-box {
    gap: 3px;
    padding: 8px;
    font-size: 12px;
  }

  .filter-box span {
    white-space: nowrap;
  }

  .filter-btn {
    padding: 3px 9px;
    font-size: 12px;
    white-space: nowrap;
  }
}
</style>