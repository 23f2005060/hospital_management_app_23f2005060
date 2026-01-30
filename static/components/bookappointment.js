export default {
  template: `
  <div class="container mt-4">
    <h5>Doctor's Availability</h5>

    <div v-for="d in groupedAvailability" :key="d.date" class="mb-3">
      <strong>{{ formatDate(d.date) }}</strong>

      <div class="mt-2">
        <button
          v-for="s in d.shifts"
          :key="s.id"
          class="btn btn-sm me-2"
          :class="selectedShift === s.id ? 'btn-primary' : 'btn-outline-success'"
          @click="selectShift(s.id)"
        >
          {{ s.shift }}
        </button>
      </div>
    </div>

    <button
      class="btn btn-success mt-3" v-if = "role ==='patient'"
      :disabled="!selectedShift"
      @click="bookAppointment"
    >Book
    </button>
    <button
      class="btn btn-outline-secondary mt-3"
      v-else
      @click="goBack"
    >
      ← Back
    </button>
  </div>
  `,
  data() {
    return {
      role: JSON.parse(localStorage.getItem("role")),
      availability: [],
      selectedShift: null
    }
  },
  mounted() {
    this.loadAvailability()
  },
  computed: {
    groupedAvailability() {
      const map = {}
      this.availability.forEach(a => {
        if (!map[a.date]) map[a.date] = []
        map[a.date].push(a)
      })

      return Object.keys(map).map(date => ({
        date,
        shifts: map[date]
      }))
    }
  },
  methods: {
    loadAvailability() {
      fetch(`/ava/doctor/${this.$route.params.doctorId}/availability`, {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(d => this.availability = d)
    },
    selectShift(id) {
      this.selectedShift = id   //only ONE selection
    },
    bookAppointment() {
      fetch("/a/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify({
          dateshift_id: this.selectedShift
        })
      })
      .then(r => r.json())
      .then(() => {
        alert("Appointment booked successfully")
        this.$router.push("/patient")
      })
    },
    formatDate(d) {
      return new Date(d).toLocaleDateString()
    },
    goBack() {
      this.$router.back()
      // or: this.$router.go(-1)
    }
  }
}
