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

// 權重去區分！！
const statusOrder = {
  '審核中': 1,
  '已駁回': 2,
  '審核通過': 3
}

const filterRecords = computed(() => {
  const list = currentFilter.value === '全部'
  ? records.value
  : records.value.filter(item => item.status === currentFilter.value)

  // 先用 [...list] 備份新陣列再排序，以免改壞原本的
  return [...list].sort((a, b) => {
    return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99)
  })
})

// 詳細資訊彈窗
const selectedRecord = ref(null)
function openDetail(item) {
  selectedRecord.value = item
}

const approvedRecord = ref(null)
function openApprove(item) {
  approvedRecord.value = item
}

function confirmApprove() {
  if (!approvedRecord.value) return
  updateRecordStatus(approvedRecord.value.id, '審核通過')
  approvedRecord.value = null
}

const rejectingRecord = ref(null)
const rejectReason = ref('')

function openReject(item) {
  rejectingRecord.value = item
  rejectReason.value = '' // 先清空
}

function confirmReject() {
  if (!rejectingRecord.value) return
  if (!rejectReason.value.trim()) {
    alert('請填寫駁回原因！')
    return
  }
  updateRecordStatus(rejectingRecord.value.id, '已駁回', rejectReason.value.trim())
  rejectingRecord.value = null
}

function updateRecordStatus(targetId, newStatus, reason = '') {
  const target = records.value.find(item => item.id === targetId)
  if(target) {
    target.status = newStatus
    if(reason) {
      target.rejectReason = reason
    }

    const saved = JSON.parse(localStorage.getItem('parking_records') || '[]')
    const savedTarget = saved.find(item => item.id === targetId)
    if (savedTarget) {
      savedTarget.status = newStatus
      if (reason) savedTarget.rejectReason = reason
      localStorage.setItem('parking_records', JSON.stringify(saved))
    }
  }
}

</script>

<template>
  <div class="records-container">
    <div class="header">
      <h1>審核申請</h1>
    </div>

    <div class="table-wrapper">
      <table class="records-table">
        <thead>
          <tr>
            <th>申請編號</th>
            <th>申請人</th>
            <th>申請單位</th>
            <th>申請日期</th>
            <th>活動時間</th>
            <th>車牌</th>
            <th>詳細資訊</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filterRecords" :key="item.id">
            <td class="bold"> {{ item.id }}</td>
            <td>{{ item.applicantName }}</td>
            <td>{{ item.department }}</td>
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
              <button class="action-btn" @click="openDetail(item)">【查看】</button>
            </td>

            <td>
              <div class="action-buttons">
                <button class="approved-btn" @click="openApprove(item)">通過</button>
                <button class="rejected-btn" @click="openReject(item)">駁回</button>
              </div>
              <div v-if="item.status !== '審核中'" class="reviewed-tag">
                （{{ item.status }}）
              </div>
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

  <!-- 審核通過彈窗 -->
   <div v-if="approvedRecord" class="modal" @click.self="approvedRecord = null">
    <div class="modal-box confirm-modal">
      <div class="modal-header">審核通過</div>
      <div class="modal-body confirm-body">
        <p class="confirm-text">確定通過此項申請？</p>
        <div class="modal-footer">
          <button class="btn-gray" @click="approvedRecord = null">取消</button>
          <button class="btn-green" @click="confirmApprove">通過</button>
        </div>
      </div>
    </div>
   </div>

   <!-- 駁回彈窗 -->
  <div v-if="rejectingRecord" class="modal" @click.self="rejectingRecord = null">
    <div class="modal-box confirm-modal">
      <div class="modal-header">駁回申請</div>
      <div class="modal-body confirm-body">
        <p class="confirm-text">確定駁回此項申請？<br />
          請填寫駁回原因
        </p>
        <textarea
          v-model="rejectReason"
          class="reject-textarea"
          rows="4"
          placeholder="請輸入駁回原因..."
        ></textarea>
        <div class="modal-footer">
          <button class="btn-gray" @click="rejectingRecord = null">取消</button>
          <button class="btn-red" @click="confirmReject">駁回</button>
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

.action-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.approved-btn, .rejected-btn {
  padding: 4px 16px;
  border-radius: 50px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.approved-btn {
  background-color: #9be89d;
}

.rejected-btn {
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

.reviewed-tag {
  margin-top: 4px;
  font-size: 12px;
  font-weight: 600;
  color: #555555;
}

.confirm-modal {
  width: 420px;
}

.confirm-body {
  text-align: center;
  padding: 24px 28px 22px;
}

.reject-textarea {
  width: 100%;
  box-sizing: border-box;
  background-color: #e6e6e6;
  border: none;
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 15px;
  font-family: inherit;
  resize: none;
  margin-bottom: 8px;
}

.reject-textarea:focus {
  outline: 2px solid #cfa028;
  background-color: #f5f5f5;
}

.btn-green {
  border: none;
  border-radius: 50px;
  padding: 6px 26px;
  font-size: 15px;
  font-weight: 700;
  background-color: #9be89d;
  cursor: pointer;
}

.btn-green:hover {
  background-color: #82db85;
}

@media (max-width: 906px) {
  .records-container {
    padding: 10px 12px;
  }

  h1 {
    font-size: 24px;
  }

  .table-wrapper {
    overflow-x: auto; /* 改為左右可以滑動 */
  }

  .records-table {
    min-width: 720px;
  }

  .records-table th,
  .records-table td {
    padding: 12px 8px;
    font-size: 14px;
    white-space: nowrap; /* 避免文字被擠到一個字一行 */
  }

  /* 變單欄 */
  .detail-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .detail-information {
    white-space: normal;
    word-break: break-word;
  }

  .detail-guests-box {
    grid-template-columns: 1fr; /* 一個一行 */
  }

  .modal-body {
    padding: 14px 16px;
  }

  .confirm-body {
    padding: 20px 18px;
  }

  .confirm-text {
    font-size: 16px;
  }
}
</style>