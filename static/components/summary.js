export default {
  template: `
  <div class="container py-4">

    <div class="d-flex justify-content-between align-items-center mb-4">
      <h4>Summary</h4>
      <button class="btn btn-outline-secondary btn-sm" @click="goBack">
        back
      </button>
    </div>

    <div class="row g-3">

      <div class="col-md-6">
        <div class="card p-3">Total number of departments : {{ summary.departments }}</div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">Total number of doctors : {{ summary.doctors }}</div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">Total number of patients : {{ summary.patients }}</div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">Total number of appointments : {{ summary.appointments }}</div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">Total number of cancelled appointments : {{ summary.cancelled }}</div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">Total number of completed appointments : {{ summary.completed }}</div>
      </div>

    </div>

  </div>
  `,
  data() {
    return {
      summary: {
        departments: 0,
        doctors: 0,
        patients: 0,
        appointments: 0,
        cancelled: 0,
        completed: 0
      }
    }
  },

  mounted() {
    this.fetchSummary()
  },

  methods: {
    fetchSummary() {
      fetch("/s/summary", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(res => res.json())
      .then(data => {
        this.summary = data
      })
    },

    goBack() {
      this.$router.push("/admin")
    }
  }
}
