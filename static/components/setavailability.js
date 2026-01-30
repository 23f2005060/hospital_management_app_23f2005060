export default {
  template: `
  <div class="card p-4">
    <div class="d-flex align-items-center mb-3">
    <button class="btn btn-outline-secondary me-2" @click="goBack">
      ← Back
    </button>
    <h4 class="mb-0">Doctor's Availability</h4>
    </div>

    <div v-for="day in days" :key="day.date" class="row align-items-center mb-2">
      <div class="col-3">
        <strong>{{ day.label }}</strong>
      </div>

      <div class="col-4">
        <button
          class="btn"
          :class="day.morning ? 'btn-success' : 'btn-outline-danger'"
          @click="day.morning = !day.morning">
          08:00AM - 12:00PM
        </button>
      </div>

      <div class="col-4">
        <button
          class="btn"
          :class="day.evening ? 'btn-success' : 'btn-outline-danger'"
          @click="day.evening = !day.evening">
          04:00PM - 09:00PM
        </button>
      </div>
    </div>

    <button class="btn btn-success mt-3" @click="saveAvailability">
      Save
    </button>
  </div>
  `,
  data() {
    return {
      doctorId: null,
      days: []
    }
  },

  created() {
    this.generateDays()
    this.loadAvailability()
  },

  methods: {
    goBack() {
      this.$router.back()
      // OR: this.$router.go(-1)
    },
    generateDays() {
      this.days = []
      const today = new Date()

      for (let i = 0; i < 7; i++) {
        const d = new Date(today)
        d.setDate(today.getDate() + i)

        const yyyy = d.getFullYear()
        const mm = String(d.getMonth() + 1).padStart(2, "0")
        const dd = String(d.getDate()).padStart(2, "0")

        this.days.push({
          date: `${yyyy}-${mm}-${dd}`,
          label: d.toLocaleDateString(),
          morning: false,
          evening: false
        })
      }
    },

    
    loadAvailability() {
      fetch("/ava/doctor/availability", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(res => {
        if (!res.ok) {
          throw new Error("Failed to load availability")
        }
        return res.json()
      })
      .then(data => {
        data.forEach(slot => {
          const day = this.days.find(d => d.date === slot.date)
          if (!day) return

          if (slot.shift === "MORNING") {
            day.morning = true
          }
          if (slot.shift === "EVENING") {
            day.evening = true
          }
        })
      })
      .catch(err => {
        console.error(err)
      })
    },


    saveAvailability() {
      const availability = []

      this.days.forEach(day => {
        availability.push({
          date: day.date,
          shift: "MORNING",
          is_available: day.morning
        })
        availability.push({
          date: day.date,
          shift: "EVENING",
          is_available: day.evening
        })
      })
      fetch("/ava/doctor/availability", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify({
          availability: availability
        })
      })
      .then(res => {
        if (!res.ok) {
          throw new Error("Request failed with status " + res.status)
        }
        return res.json()
      })
      .then(data => {
        alert(data.message)
      })
      .catch(err => {
        alert("Error: " + err.message)
      })
    }
  }
}
