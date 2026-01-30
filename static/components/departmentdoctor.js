export default {
  template: `
  <div class="container mt-4">

    <div class="d-flex justify-content-between mb-3">
      <h5>Department of {{ department.name }}</h5>
      <div>
        <button class="btn btn-outline-secondary btn-sm me-2" @click="$router.back()">Go Back</button>
        <logout></logout>
      </div>
    </div>

    <p class="text-muted">{{ department.description }}</p>

    <h6>Doctors list</h6>
    <div class="card mb-2" v-for="d in department.doctors" :key="d.id">
      <div class="card-body d-flex justify-content-between align-items-center">
        <span>Dr.{{ d.name }} | {{d.qualification}} | {{d.experience}}years </span>
        <div>
          <button
            class="btn btn-outline-success btn-sm me-2"
            @click="checkAvailability(d.id)"
          >
            check availability
          </button>
        </div>
      </div>
    </div>

  </div>
  `,
  data() {
    return {
      department: {
        name: "",
        description: "",
        doctors: []
      }
    }
  },
  mounted() {
    this.loadDepartment()
  },
  methods: {
    loadDepartment() {
      fetch(`/d/departments/${this.$route.params.id}/doctors`, {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(d => this.department = d)
    },
    checkAvailability(doctorId) {
      this.$router.push(`/patient/doctors/${doctorId}/availability`)
    }
  }
}
