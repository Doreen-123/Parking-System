<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 改用下面的，如果用 toISOString() 會差一天
function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const today = formatDate(new Date()) // 抓今天日期

const form = ref({
  campus: '博愛校區',
  department: '',
  applicantName: '',
  applicantEmail: '',
  applyDate: today,
  eventDate: '',
  eventName: '',
  supervisorName: '', 
  supervisorEmail: '', 
  notes: '',
  guests: [
    { plate: '', name: '', phone: '', startTime: '', endTime: '' }
  ]
})

// 國定假日與補假清單（依行政院人事行政總處 115、116 年辦公日曆表核對）
const holidays = [
  '2026-12-25',
  '2027-01-01',
  '2027-02-04', 
  '2027-02-05', 
  '2027-02-06', 
  '2027-02-07', 
  '2027-02-08', 
  '2027-02-09', 
  '2027-02-10', 
  '2027-02-28', 
  '2027-03-01', 
  '2027-04-04', 
  '2027-04-05', 
  '2027-04-06', 
  '2027-04-30', 
  '2027-05-01',
  '2027-06-09', 
  '2027-09-15', 
  '2027-09-28', 
  '2027-10-10', 
  '2027-10-11',
  '2027-10-25', 
  '2027-12-24', 
  '2027-12-25', 
  '2027-12-31',  
]

function isHoliday(date) {
  const day = date.getDay() // 0 = 週日, 6 = 週六
  return day === 0 || day === 6 || holidays.includes(formatDate(date))
}

// 申請日期 + 2
const minEventDate = computed(() => {
  if (!form.value.applyDate) return ''
  const [y, m, d] = form.value.applyDate.split('-').map(Number)
  const target = new Date(y, m - 1, d)

  let workDays = 0
  while (workDays < 2) {
    target.setDate(target.getDate() + 1)
    if (!isHoliday(target)) {
      workDays++
    }
  }
  return formatDate(target)
})

// 檢查臺灣常見車牌格式
function isValidPlate(plate) {
  const normalized = plate.trim().toUpperCase()
  const patterns = [
    /^[A-HJ-NP-Z]{3}-?\d{4}$/,                                // 新式 7 碼
    /^([A-HJ-NP-Z]{2}|[A-HJ-NP-Z]\d|\d[A-HJ-NP-Z])-?\d{4}$/,  // 舊式 6 碼汽車（如 AB-1234、A1-2345）
    /^\d{4}-?([A-HJ-NP-Z]{2}|[A-HJ-NP-Z]\d|\d[A-HJ-NP-Z])$/,  // 舊式 6 碼汽車（如 1234-AB、1234-A1）
    /^([A-HJ-NP-Z]{3}-?\d{3}|\d{3}-?[A-HJ-NP-Z]{3})$/         // 舊式 6 碼機車（如 ABC-123、123-ABC）
  ]
  return patterns.some(regex => regex.test(normalized))
}

// 檢查臺灣常見電話格式
function isValidTaiwanPhone(phone) {
  const cleaned = phone.trim().replace(/[\s\-()]/g, '')
  const mobileRegex = /^09\d{8}$/
  const landlineRegex = /^0[2-8]\d{7,8}$/
  return mobileRegex.test(cleaned) || landlineRegex.test(cleaned)
}


function addGuest() {
  form.value.guests.push({ plate: '', name: '', phone: '', startTime: '', endTime: '' })
}

function removeGuest(index) {
  if(form.value.guests.length > 1) {
    form.value.guests.splice(index, 1)
  }
}

const csvInput = ref(null)

function triggerCsvUpload() {
  csvInput.value?.click()
}

// 加上 \uFEFF 讓 Excel 開啟中文不會亂碼
function downloadCsvTemplate() {
  const content =
    '\uFEFF車號,姓名,電話,進入時間,離開時間\r\n' +
    'ABC-1234,王小明,0912-345-678,09:00,12:00\r\n' +
    'AB-5678,陳小美,02-2311-3040,10:00,15:00'
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '貴賓名單範本.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function parseCsvLine(line) {
  const result = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  result.push(current.trim())
  return result
}

function normalizeTime(value) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/)
  if (!match) return ''
  const hour = match[1].padStart(2, '0')
  const minute = match[2]
  if (Number(hour) > 23 || Number(minute) > 59) return ''
  return `${hour}:${minute}`
}

async function handleCsvUpload(event) {
  const input = event.target
  const file = input.files?.[0]
  if (!file) return

  try {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('請選擇 .csv 格式的檔案！')
      return
    }

    // 先用 UTF-8 解碼，如果出現亂碼字元就改用 Big5
    const buffer = await file.arrayBuffer()
    let text = new TextDecoder('utf-8').decode(buffer)
    if (text.includes('\uFFFD')) {
      text = new TextDecoder('big5').decode(buffer)
    }
    text = text.replace(/^\uFEFF/, '') 

    const lines = text.split(/\r\n|\n|\r/).filter(line => line.trim() !== '')
    if (lines.length === 0) {
      alert('CSV 檔案是空的！')
      return
    }

    const firstRow = parseCsvLine(lines[0])
    const firstCell = (firstRow[0] || '').toLowerCase()
    const hasHeader =
      firstCell.includes('車號') ||
      firstCell.includes('車牌') ||
      firstCell === 'plate'

    const dataLines = hasHeader ? lines.slice(1) : lines
    const importedGuests = []
    const warnings = []

    dataLines.forEach((line, idx) => {
      const rowNumber = hasHeader ? idx + 2 : idx + 1
      const cols = parseCsvLine(line)
      if (cols.every(col => col === '')) return

      const [rawPlate = '', rawName = '', rawPhone = '', rawStart = '', rawEnd = ''] = cols
      const plate = rawPlate.toUpperCase()
      const name = rawName
      const phone = rawPhone
      const startTime = normalizeTime(rawStart)
      const endTime = normalizeTime(rawEnd)

      if (!plate) {
        warnings.push(`第 ${rowNumber} 列缺少車號`)
      } else if (!isValidPlate(plate)) {
        warnings.push(`第 ${rowNumber} 列車號「${plate}」格式不正確`)
      }

      if (phone && !isValidTaiwanPhone(phone)) {
        warnings.push(`第 ${rowNumber} 列電話「${phone}」格式不正確`)
      }

      if (rawStart && !startTime) {
        warnings.push(`第 ${rowNumber} 列進入時間「${rawStart}」格式不正確`)
      }

      if (rawEnd && !endTime) {
        warnings.push(`第 ${rowNumber} 列離開時間「${rawEnd}」格式不正確`)
      }

      if (startTime && endTime && endTime <= startTime) {
        warnings.push(`第 ${rowNumber} 列離開時間須晚於進入時間`)
      }

      importedGuests.push({ plate, name, phone, startTime, endTime })
    })

    if (importedGuests.length === 0) {
      alert('沒有可匯入的貴賓資料，請確認檔案內容！')
      return
    }

    const hasOnlyEmptyRow =
      form.value.guests.length === 1 &&
      !form.value.guests[0].plate.trim() &&
      !form.value.guests[0].name.trim() &&
      !form.value.guests[0].phone.trim() &&
      !form.value.guests[0].startTime &&
      !form.value.guests[0].endTime

    if (hasOnlyEmptyRow) {
      form.value.guests = importedGuests
    } else {
      form.value.guests.push(...importedGuests)
    }

    if (warnings.length > 0) {
      alert(
        `已匯入 ${importedGuests.length} 筆貴賓資料，但以下資料請在下方卡片修正：\n- ${warnings.join('\n- ')}`
      )
    } else {
      alert(`成功匯入 ${importedGuests.length} 筆貴賓資料！`)
    }
  } catch (error) {
    console.error(error)
    alert('讀取 CSV 檔案失敗，請確認檔案格式是否正確！')
  } finally {
    input.value = '' 
  }
}

function handleSubmit() {
  if(!form.value.department || !form.value.applicantName || !form.value.eventDate) {
    alert('請填寫申請單位、申請人姓名與活動日期！')
    return
  }

  if (!form.value.applyDate) {
    alert('請填寫申請日期！')
    return
  }

  if (form.value.eventDate < minEventDate.value) {
    alert(`申請期限為活動 2 日前提出（扣除例假日），最早可選日期為 ${minEventDate.value}！`)
    return
  }

  // 檢查每位貴賓的車號與電話
  for (let i = 0; i < form.value.guests.length; i++) {
    const guest = form.value.guests[i]
    const plate = guest.plate.trim()
    const phone = guest.phone.trim()

    if (!plate) {
      alert(`請填寫第 ${i + 1} 位貴賓的車號！`)
      return
    }

    if (!isValidPlate(plate)) {
      alert(`第 ${i + 1} 位貴賓的車號「${plate}」格式不正確！\n範例：ABC-1234、AB-1234、1234-AB`)
      return
    }

    if (phone && !isValidTaiwanPhone(phone)) {
      alert(`第 ${i + 1} 位貴賓的電話「${phone}」格式不正確！\n範例：0912-345-678 或 02-2311-3040`)
      return
    }
  }

  // some() 是只要有一筆資料符合條件就回傳 true
  const isInvalidTime = form.value.guests.some(
    g => g.startTime && g.endTime && g.endTime <= g.startTime
  )
  if(isInvalidTime) {
    alert('離開時間必須晚於進入時間！')
    return
  }

  const saveRecords = JSON.parse(localStorage.getItem('parking_records') || '[]') 
  const prefix = form.value.campus === '博愛校區'? 'A' : 'B'
  const normalizedGuests = form.value.guests.map(g => ({
    ...g,
    plate: g.plate.trim().toUpperCase(),
    phone: g.phone.trim()
  }))

  const newRecord = {
    id: prefix + String(Math.floor(1000 + Math.random() * 9000)),
    ...form.value, 
    guests: normalizedGuests, 
    status: '審核中'
  }

  saveRecords.unshift(newRecord) // 把新資料塞到最前面，再存進去
  localStorage.setItem('parking_records',JSON.stringify(saveRecords))

  
  alert('申請已送出！')
  router.push('/records')
}

</script>

<template>
  <div class="apply-container">
    <!-- 加上 @submit.prevent="handleSubmit" 防止送出表單時頁面重新整理 -->
    <form @submit.prevent="handleSubmit" class="apply-form">
      <div class="section-block">
        <label class="section-title">停放校區選擇 (擇一)</label>
        <div class="campus-group">
          <button type="button" class="campus-btn" :class="{ active: form.campus === '博愛校區'}" @click="form.campus = '博愛校區'">
            博愛校區
          </button>

          <button type="button" class="campus-btn" :class="{ active: form.campus === '天母校區'}" @click="form.campus = '天母校區'">
            天母校區
          </button>
        </div>

      </div>

      <div class="form-grid">
        <div class="form-group">
          <label>申請單位</label>
          <input v-model="form.department" type="text">
        </div>
        
        <div class="form-group">
          <label>申請人姓名</label>
          <input v-model="form.applicantName" type="text">
        </div>

        <div class="form-group">
          <label>申請人信箱 Email</label>
          <input v-model="form.applicantEmail" type="email">
        </div>

        <div class="form-group">
          <label>申請日期</label>
          <input v-model="form.applyDate" type="date" disabled>
        </div>

        <div class="form-group">
          <label>活動日期（請於 2 個工作日前申請）</label>
          <input v-model="form.eventDate" type="date" :min="minEventDate">
        </div>

        <div class="form-group">
          <label>活動名稱</label>
          <input v-model="form.eventName" type="text">
        </div>

      </div>

      <div class="section-block">
        <div class="guest-header">
        <div>
          <span style="font-weight:700;">貴賓名單</span>
          <p style="margin:2px 0 0; font-weight:700;">(本校採車牌辨識系統，請務必確認車號正確)</p>
        </div>

        <div class="guest-actions">
          <input
            ref="csvInput"
            type="file"
            accept=".csv,text/csv"
            class="hidden-file-input"
            @change="handleCsvUpload"
          />
          <button class="csv-btn" type="button" @click="downloadCsvTemplate">下載範本</button>
          <button class="csv-btn" type="button" @click="triggerCsvUpload">匯入 CSV</button>
          <!-- 要寫 type="button" ，不然預設是 submit ，會跳轉頁面 -->
          <button class="add-guest-btn" type="button" @click="addGuest">新增貴賓 +</button>
        </div>
        </div>

        <div class="guests-wrapper">
          <div v-for="(guest, index) in form.guests" :key="index" class="guest-card">
            <div class="guest-fields">
              <div class="form-group">
                <label>車號</label>
                <input v-model="guest.plate" type="text"/>
              </div>

              <div class="form-group">
                <label>姓名</label>
                <input v-model="guest.name" type="text"/>
              </div>

              <div class="form-group">
                <label>電話</label>
                <input v-model="guest.phone" type="tel"/>
              </div>

              <div class="form-group">
                <label>進入校區起訖時間</label>
                <div class="time-range-inputs">
                  <input v-model="guest.startTime" type="time"/>
                  <span>～</span>
                  <input v-model="guest.endTime" type="time"/>
                </div>
              </div>
            </div>
            <button v-if="form.guests.length > 1" type="button" class="delete-btn" @click="removeGuest(index)">
              🗑️
            </button>
          </div>
        </div>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label>申請單位主管</label>
          <input v-model="form.supervisorName" type="text">
        </div>
        
        <div class="form-group">
          <label>單位主管 Email</label>
          <input v-model="form.supervisorEmail" type="email">
        </div>
      </div>
      <div class="form-group">
        <label>特殊備註事項 (選填)</label>
        <textarea v-model="form.notes" rows="4"></textarea>
      </div>

      <div style="text-align: center;">
        <button type="submit" class="submit-btn">確認送出並交由主管審核</button>
      </div>

    </form>
  </div>
</template>

<style scoped>
.apply-container {
  max-width: 960px;
  margin: 0 auto;
  padding: 7px 20px;
}

.apply-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-title {
  display: block;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 8px;
}

.campus-group { 
  display: flex;
  justify-content: center; 
  gap: 40px; 
  margin-top: 12px; 
}

.campus-btn, .submit-btn { 
  padding: 12px 42px; 
  border-radius: 14px; 
  border: 2px solid transparent; 
  background-color: #f3e6be; 
  font-size: 16px; 
  font-weight: 600; 
  cursor: pointer; 
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1); 
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.campus-btn.active, .submit-btn.active { 
  background-color: #FFEFC1; 
  border-color: #f0be33; 
}

.campus-btn:hover, .submit-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
  background-color: #f7df94;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)); /* 改用這個，視覺看起來才會較平衡 */
  gap: 20px 36px;
}

.form-group label {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

/* 讓 textarea 跟 input 長得一樣 */
input, textarea { 
  width: 100%; 
  box-sizing: border-box; 
  background-color: #e6e6e6; 
  border: none; 
  border-radius: 10px; 
  padding: 12px 14px; 
  font-size: 15px; 
  font-family: inherit;
}

.guest-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap; 
  gap: 8px;
  margin-bottom: 10px;
}

.add-guest-btn {
  background-color: #f3e6be;
  border: none;
  border-radius: 50px;
  padding: 6px 16px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.add-guest-btn:hover {
  background-color: #e6d194;
}

.guest-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.hidden-file-input {
  display: none;
}

.csv-btn {
  background-color: #ffffff;
  border: 1.5px solid #e6d194;
  border-radius: 50px;
  padding: 5px 14px;
  font-size: 14px;
  font-weight: 700;
  color: #333;
  cursor: pointer;
}

.csv-btn:hover {
  background-color: #fdf7e7;
}

.guests-wrapper {
  background-color: #ffffff;
  border-radius: 16px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.guest-card {
  position: relative;
  background-color: #fdf7e7;
  border-radius: 12px;
  padding: 16px 50px 16px 18px;
}

.guest-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
  gap: 14px 28px;
}

.delete-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #ff6b6b;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.time-range-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-range-inputs input {
  flex: 1;
  min-width: 0;
}

/* 防止暴衝 */
.apply-container,
.guests-wrapper,
.guest-card,
.form-group {
  box-sizing: border-box;
  max-width: 100%;
}

.csv-btn,
.add-guest-btn {
  white-space: nowrap;
}

/* 加上一個不可編輯的感覺 */
input:disabled {
  color: #666;
  cursor: not-allowed;
} 

@media (max-width: 650px) {
  .apply-container {
    padding: 10px 14px 28px;
  }

  .apply-form {
    gap: 18px;
  }

  .section-title {
    font-size: 18px;
  }

  .campus-group {
    gap: 14px;
  }

  .campus-btn {
    flex: 1;
    padding: 12px 16px;
    font-size: 15px;
  }

  .form-grid,
  .guest-fields {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .guest-header {
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .guest-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .guests-wrapper {
    padding: 12px;
  }

  .guest-card {
    padding: 16px 14px;
  }

  .delete-btn {
    top: 12px;
    right: 12px;
    transform: none;
    width: 28px;
    height: 28px;
  }

  .time-range-inputs {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }

  .time-range-inputs span {
    text-align: center;
    line-height: 1;
  }

  .time-range-inputs input {
    width: 100%;
    padding: 10px 12px;
  }

  .submit-btn {
    width: 100%;
    padding: 12px 20px;
    font-size: 15px;
  }
}

</style>