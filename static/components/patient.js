export default {
  template: `
  <div class="container mt-4">

    <div class="d-flex justify-content-between mb-4">
      <h4>Welcome {{ username }}</h4>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary btn-sm" @click="goToSearch">
        Search
        </button>
        <button class="btn btn-outline-secondary btn-sm" @click="viewHistory(patient_id)">
        History
        </button>
        <button class="btn btn-outline-secondary btn-sm" @click="editProfile">
        Edit Profile
        </button>
        <logout></logout>
    </div>
    </div>

    <!-- Departments -->
    <h5>Departments</h5>
    <div class="card mb-4" v-for="d in departments" :key="d.id">
      <div class="card-body d-flex justify-content-between">
        <span>{{ d.name }}</span>
        <button class="btn btn-outline-primary btn-sm" @click="viewDepartment(d.id)">
            view details
        </button>
      </div>
    </div>

    <!-- Appointments -->
    <h5>Upcoming Appointments</h5>
    <table class="table table-bordered">
      <thead>
        <tr>
          <th>#</th>
          <th>Doctor</th>
          <th>Dept</th>
          <th>Date</th>
          <th>Time</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(a, i) in appointments" :key="a.id">
          <td>{{ i + 1 }}</td>
          <td>{{ a.doctor }}</td>
          <td>{{ a.department }}</td>
          <td>{{ a.date }}</td>
          <td>{{ a.shift }}</td>
          <td>
            <button class="btn btn-danger btn-sm" @click="cancelAppointment(a.id)">
              cancel
            </button>
          </td>
        </tr>
      </tbody>
    </table>

  </div>
  `,
  data() {
    return {
      patient_id: "",
      departments: [],
      appointments: [],
      username: JSON.parse(localStorage.getItem("username"))
    }
  },
  mounted() {
    this.loadDepartments()
    this.loadAppointments()
    this.getid()
  },
  methods: {
    loadDepartments() {
      fetch("/dp/departments", {
        headers: { "Authentication-Token": localStorage.getItem("token") }
      })
      .then(r => r.json())
      .then(d => this.departments = d)
    },
    viewDepartment(deptId) {
        this.$router.push(`/patient/departments/${deptId}`)
    },
    loadAppointments() {
      fetch("/a/patient/appointments", {
        headers: {
            "Authentication-Token": localStorage.getItem("token")
        }
    }).then(r => r.json()).then(d => this.appointments = d)
    },
    editProfile() {
        this.$router.push("/patient/edit")
    },
    cancelAppointment(appointmentId) {
      if (!confirm("Are you sure you want to cancel this appointment?")) {
        return
      }

      fetch(`/a/appointments/${appointmentId}/cancel`, {
        method: "PUT",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(d => {
        alert(d.message)
        this.loadAppointments() // 🔄 refresh list
      })
    },
    getid(){
      fetch('/p/me', {method: "GET", headers: {
          "Authentication-Token": localStorage.getItem("token")
        }}).then(r => r.json()).then(d => this.patient_id = d.id)
    },
    viewHistory(id) {
      this.$router.push(`/patienthistory/${id}`)
    },
    goToSearch() {
      this.$router.push("/patient/searchdoctor")
    }
  }
}
