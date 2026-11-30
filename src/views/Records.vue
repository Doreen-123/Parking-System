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
  }
]
</script>

<template>
  <div class="records-container">
    <h1>申請紀錄</h1>
  </div>

</template>

<style scoped>
.records-container {
  max-width: 960px;
  margin: 0 auto;
  padding: 7px 20px;
}

h1 {
  margin-top: 0;     
  margin-bottom: 12px; 
}

</style>