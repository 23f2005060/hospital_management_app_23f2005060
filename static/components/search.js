export default {
  template: `
<div class="container py-4">
  <button class="btn btn-outline-secondary mb-3" @click="goBack">
    ← Back
  </button>
  <h4 class="mb-4">Search Doctors</h4>
  <div class="row g-2 mb-3">
    <div class="col-md-4">
      <select v-model="doctorDept" class="form-select">
        <option value="">Select Department</option>
        <option v-for="d in departments" :key="d.id" :value="d.id">
          {{ d.name }}
        </option>
      </select>
    </div>

    <div class="col-md-4">
      <input class="form-control" placeholder="Enter name"
             v-model="doctorName">
    </div>

    <div class="col-md-2">
      <button class="btn btn-success w-100" @click="searchDoctors">
        Search
      </button>
    </div>
  </div>

  <div class="row g-3 mb-5">
    <p v-if="doctorMessage" class="text-danger fw-semibold">
    {{ doctorMessage }}
    </p>
    <div v-for="doc in doctors" :key="doc.id" class="col-md-3">
      <div class="card shadow-sm">
        <div class="card-body">
          <h6>{{ doc.name }}</h6>
          <p class="text-muted small">{{ doc.department }}</p>

          <span v-if="!doc.active" class="badge bg-danger mb-2">
            Blacklisted
          </span>

          <div class="d-flex gap-2">
            <button class="btn btn-outline-primary btn-sm"
              :disabled="!doc.active"
              @click="editDoctor(doc.id)">Edit</button>

            <button class="btn btn-outline-danger btn-sm"
              :disabled="!doc.active"
              @click="deleteDoctor(doc.id)">Delete</button>

            <button v-if="doc.active"
              class="btn btn-outline-warning btn-sm"
              @click="blacklistDoctor(doc.id)">Blacklist</button>

            <button v-else
              class="btn btn-outline-success btn-sm"
              @click="unblockDoctor(doc.id)">Unblock</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <h4 class="mb-4">Search Patients</h4>
  <div class="row g-2 mb-3">
    <div class="col-md-4">
      <input class="form-control"
             placeholder="Enter name"
             v-model="patientName">
    </div>

    <div class="col-md-2">
      <button class="btn btn-success w-100" @click="searchPatients">
        Search
      </button>
    </div>
  </div>

  <div class="row g-3">
    <p v-if="patientMessage" class="text-danger fw-semibold">
    {{ patientMessage }}
    </p>
    <div v-for="pat in patients" :key="pat.id" class="col-md-3">
      <div class="card shadow-sm">
        <div class="card-body">
          <h6>{{ pat.name }}</h6>

          <span v-if="!pat.active" class="badge bg-danger mb-2">
            Blacklisted
          </span>

          <div class="d-flex gap-2">
            <button class="btn btn-outline-primary btn-sm"
              :disabled="!pat.active"
              @click="editPatient(pat.id)">Edit</button>

            <button class="btn btn-outline-danger btn-sm"
              :disabled="!pat.active"
              @click="deletePatient(pat.id)">Delete</button>

            <button v-if="pat.active"
              class="btn btn-outline-warning btn-sm"
              @click="blacklistPatient(pat.id)">Blacklist</button>

            <button v-else
              class="btn btn-outline-success btn-sm"
              @click="unblockPatient(pat.id)">Unblock</button>
          </div>
        </div>
      </div>
    </div>
  </div>

</div>
`,

  data() {
    return {
      departments: [],
      doctorName: "",
      doctorDept: "",
      patientName: "",
      doctors: [],
      doctorMessage: null,
      patients: [],
      patientMessage: null
    };
  },

  mounted() {
    fetch("/dp/departments", {
      headers: { "Authentication-Token": localStorage.getItem("token") }
    })
      .then(res => res.json())
      .then(data => this.departments = data);
  },

  methods: {
    searchDoctors() {
        const params = new URLSearchParams();
        if (this.doctorName) params.append("name", this.doctorName);
        if (this.doctorDept) params.append("department_id", this.doctorDept);

        fetch(`/d/search?${params.toString()}`, {
            headers: { "Authentication-Token": localStorage.getItem("token") }
        })
            .then(res => res.json())
            .then(res => {
            this.doctors = res.data;
            this.doctorMessage = res.message;
            });
        },
    
    searchPatients() {
    fetch(`/p/search?name=${this.patientName}`, {
        headers: { "Authentication-Token": localStorage.getItem("token") }
    })
        .then(res => res.json())
        .then(res => {
        this.patients = res.data;
        this.patientMessage = res.message;
        });
    },

    // reuse admin actions
    editDoctor(id) { this.$router.push(`/editdoc/${id}`); },
    editPatient(id) { this.$router.push(`/editpatient/${id}`); },

    deleteDoctor(id) {
      fetch(`/d/doctor/${id}`, {
        method: "DELETE",
        headers: { "Authentication-Token": localStorage.getItem("token") }
      }).then(() => this.searchDoctors());
    },

    deletePatient(id) {
      fetch(`/p/patient/${id}`, {
        method: "DELETE",
        headers: { "Authentication-Token": localStorage.getItem("token") }
      }).then(() => this.searchPatients());
    },

    blacklistDoctor(id) {
      fetch(`/d/doctor/${id}/blacklist`, {
        method: "PATCH",
        headers: { "Authentication-Token": localStorage.getItem("token") }
      }).then(() => this.searchDoctors());
    },

    unblockDoctor(id) {
      fetch(`/d/doctor/${id}/unblock`, {
        method: "PATCH",
        headers: { "Authentication-Token": localStorage.getItem("token") }
      }).then(() => this.searchDoctors());
    },

    blacklistPatient(id) {
      fetch(`/p/patient/${id}/blacklist`, {
        method: "PATCH",
        headers: { "Authentication-Token": localStorage.getItem("token") }
      }).then(() => this.searchPatients());
    },

    unblockPatient(id) {
      fetch(`/p/patient/${id}/unblock`, {
        method: "PATCH",
        headers: { "Authentication-Token": localStorage.getItem("token") }
      }).then(() => this.searchPatients());
    },
    goBack() {
        this.$router.back();
    }
  }
};
