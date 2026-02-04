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

    <div class="row mt-4">
      <div class="col-md-6">
        <div class="card p-3">
          <h6 class="mb-3">Doctors vs Patients</h6>
          <canvas id="usersPie"></canvas>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card p-3">
          <h6 class="mb-3">Appointments status</h6>
          <canvas id="appointmentsPie"></canvas>
        </div>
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
      },
      usersChart: null,
      appointmentsChart: null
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
        this.drawCharts()
      })
    },

    drawCharts() {

      const booked =
        this.summary.appointments
        - this.summary.completed
        - this.summary.cancelled

      // -------- doctors vs patients ----------
      const usersCtx = document.getElementById("usersPie")

      if (this.usersChart) this.usersChart.destroy()

      this.usersChart = new Chart(usersCtx, {
        type: "pie",
        data: {
          labels: ["Doctors", "Patients"],
          datasets: [{
            data: [
              this.summary.doctors,
              this.summary.patients
            ]
          }]
        }
      })


      // -------- appointments status ----------
      const apptCtx = document.getElementById("appointmentsPie")

      if (this.appointmentsChart) this.appointmentsChart.destroy()

      this.appointmentsChart = new Chart(apptCtx, {
        type: "pie",
        data: {
          labels: ["Completed", "Cancelled", "Booked"],
          datasets: [{
            data: [
              this.summary.completed,
              this.summary.cancelled,
              booked
            ]
          }]
        }
      })
    },

    goBack() {
      this.$router.push("/admin")
    }
  }
}
