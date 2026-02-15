export default {
  template: `
  <div class="container mt-4">

    <div class="d-flex justify-content-between mb-3">
      <h3>Welcome! Dr. {{ doctor.name }}</h3>
      <logout></logout>
    </div>

    <!-- Upcoming Appointments -->
    <h4>Upcoming Appointments</h4>
    <table class="table table-bordered">
      <thead>
        <tr>
          <th>#</th>
          <th>Patient Name</th>
          <th>Age</th>
          <th>Gender</th>
          <th>Date</th>
          <th>Shift</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(a, i) in appointments" :key="a.id">
          <td>{{ i + 1 }}</td>
          <td>{{ a.patient }}</td>
          <td>{{ a.age }}</td>
          <td>{{ a.gender }}</td>
          <td>{{ a.date }}</td>
          <td>{{ a.shift }}</td>
          <td>
            <button class="btn btn-success btn-sm me-2" @click="prescribe(a.id)">
              Prescribe
            </button>
            <button class="btn btn-danger btn-sm"
              @click="cancelAppointment(a.id)">
              cancel
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Assigned Patients -->
    <h4 class="mt-4">Assigned Patients</h4>
    <ul class="list-group">
      <li class="list-group-item d-flex justify-content-between"
          v-for="p in patients" :key="p.id">
        {{ p.name }} {{p.age}}/{{p.gender}}
        <button class="btn btn-primary btn-sm" @click="viewHistory(p.id)">view</button>
      </li>
    </ul>
    <!-- consulted Patients -->
    <h4 class="mt-4">Consulted Patients</h4>
    <ul class="list-group">
      <li class="list-group-item d-flex justify-content-between"
          v-for="p in completed" :key="p.id">
        {{ p.name }} {{p.age}}/{{p.gender}}
        <button class="btn btn-primary btn-sm" @click="viewHistory(p.id)">view</button>
      </li>
    </ul>

    <router-link to="/setavailabilty" class="btn btn-success mt-4">
      Provide Availability
    </router-link>

  </div>
  `,

  data() {
    return {
      doctor: {},
      appointments: [],
      patients: [],
      completed: []
    }
  },

  mounted() {
    this.loadDoctor()
    this.loadAppointments()
    this.loadPatients()
    this.consultedPatients()
  },

  methods: {
    prescribe(appointmentId) {
      this.$router.push(`/updatehistory/${appointmentId}`)
    },
    viewHistory(patientId) {
      this.$router.push(`/patienthistory/${patientId}`)
    },
    loadDoctor() {
    fetch("/d/doctor/me", {
      headers: {
        "Authentication-Token": localStorage.getItem("token")
      }
    })
    .then(r => r.json())
    .then(data => this.doctor = data)
    },
    loadAppointments() {
      fetch("/a/doctor/appointments", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(data => this.appointments = data)
    },

    loadPatients() {
      fetch("/p/doctor/patients", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(data => this.patients = data)
    },
    consultedPatients() {
      fetch("/p/doctor/patients/completed", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(data => this.completed = data)
    },  
    cancelAppointment(id) {
      fetch(`/a/appointments/${id}/cancel`, {
        method: "PUT",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      }).then(() => this.loadAppointments())
    }
  }
}
