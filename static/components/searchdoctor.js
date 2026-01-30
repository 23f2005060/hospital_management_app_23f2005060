export default {
  template: `
  <div class="container mt-4">

    <div class="d-flex justify-content-between mb-3">
      <h5>Search Doctors</h5>
      <button class="btn btn-outline-secondary btn-sm" @click="$router.back()">
        back
      </button>
    </div>

    <div class="row mb-4">
      <div class="col-md-4">
        <label>Department</label>
        <select class="form-select" v-model="department_id">
          <option value="">select department</option>
          <option v-for="d in departments" :key="d.id" :value="d.id">
            {{ d.name }}
          </option>
        </select>
      </div>

      <div class="col-md-4">
        <label>Name</label>
        <input
          type="text"
          class="form-control"
          placeholder="enter name"
          v-model="name"
        />
      </div>

      <div class="col-md-4 d-flex align-items-end">
        <button class="btn btn-success w-100" @click="search">
          search
        </button>
      </div>
    </div>

    <h6 v-if="doctors.length">Doctors list</h6>

    <div class="card mb-2" v-for="d in doctors" :key="d.id">
      <div class="card-body d-flex justify-content-between align-items-center">
        <span>
          Dr. {{ d.name }} | {{ d.qualification }} | {{ d.experience }}
        </span>
        <button
          class="btn btn-outline-success btn-sm"
          @click="checkAvailability(d.id)"
        >
          check availability
        </button>
      </div>
    </div>

    <p v-if="searched && !doctors.length" class="text-muted">
      No doctors found
    </p>

  </div>
  `,
  data() {
    return {
      departments: [],
      department_id: "",
      name: "",
      doctors: [],
      searched: false
    }
  },
  mounted() {
    this.loadDepartments()
  },
  methods: {
    loadDepartments() {
      fetch("/dp/departments", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(d => this.departments = d)
    },
    search() {
      const params = new URLSearchParams()
      if (this.name) params.append("name", this.name)
      if (this.department_id) params.append("department_id", this.department_id)

      fetch(`/d/search/patient?${params.toString()}`, {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(d => {
        this.doctors = d.doctors
        this.searched = true
      })
    },
    checkAvailability(doctorId) {
      this.$router.push(`/patient/doctors/${doctorId}/availability`)
    }
  }
}
