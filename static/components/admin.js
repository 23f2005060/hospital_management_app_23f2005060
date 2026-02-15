export default {
    template : `<div class="admin-dashboard container-fluid py-4 bg-light">

  <!-- Header -->
  <header class="d-flex flex-wrap align-items-center justify-content-between mb-4 p-3 bg-white shadow-sm rounded">
    <h3 class="mb-2 mb-md-0">Welcome Admin</h3>
    <button type="button" @click=Department>Departments</button>
    <button type="button" @click="goSearch">Search</button>
    <button type="button" @click="goSummary">Summary</button>
    <logout></logout>
  </header>


  <!-- Doctors -->
  <section class="mb-5">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Registered Doctors</h4>
      <button class="btn btn-success btn-sm" @click="createDoctor">
        + Add Doctor
      </button>
    </div>

    <div class="row g-3">
      <div
        v-for="doc in doctors"
        :key="doc.id"
        class="col-md-4 col-lg-3"
      >
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <h6 class="card-title mb-1">{{ doc.name }}</h6>
              <span v-if="!doc.active" class="badge bg-danger">Blacklisted</span>
            </div> 
            <p class="text-muted small mb-3">{{ doc.department }}</p>

            <div class="d-flex gap-2">
              <button class="btn btn-outline-primary btn-sm" :disabled="!doc.active" @click="editDoctor(doc.id)">Edit</button>
              <button class="btn btn-outline-danger btn-sm" :disabled="!doc.active" @click="deleteDoctor(doc.id)">Delete</button>
              <button v-if="doc.active" class="btn btn-outline-warning btn-sm" @click="blacklistDoctor(doc.id)">
              Blacklist</button>
              <button v-else class="btn btn-outline-success btn-sm" @click="unblockDoctor(doc.id)">Unblock</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Patients -->
  <section class="mb-5">
    <h4 class="mb-3">Registered Patients</h4>

    <div class="row g-3">
      <div
        v-for="pat in patients"
        :key="pat.id"
        class="col-md-4 col-lg-3"
      >
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <h6 class="card-title mb-3">{{ pat.name }}</h6>
              <span v-if="!pat.active" class="badge bg-danger">Blacklisted</span>
            </div> 
            <div class="d-flex gap-2">
              <button class="btn btn-outline-primary btn-sm" :disabled="!pat.active" @click="editPatient(pat.id)">Edit</button>
              <button class="btn btn-outline-danger btn-sm" :disabled="!pat.active" @click="deletePatient(pat.id)">Delete</button>
              <button v-if="pat.active" class="btn btn-outline-warning btn-sm" @click="blacklistPatient(pat.id)">
              Blacklist</button>
              <button v-else class="btn btn-outline-success btn-sm" @click="unblockPatient(pat.id)">Unblock</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Appointments -->
  <section>
    <h4 class="mb-3">Upcoming Appointments</h4>

    <div class="table-responsive bg-white shadow-sm rounded">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-dark">
          <tr>
            <th>#</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Department</th>
            <th>History</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(a, i) in appointments" :key="a.id">
            <td>{{ i + 1 }}</td>
            <td>{{ a.patient }}</td>
            <td>{{ a.doctor }}</td>
            <td>{{ a.department }}</td>
            <td>
              <button class="btn btn-sm btn-outline-info" @click="viewHistory(a.patient_id)">
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <!-- Appointments -->
  <section>
    <h4 class="mb-3">completed Appointments</h4>

    <div class="table-responsive bg-white shadow-sm rounded">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-dark">
          <tr>
            <th>#</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Department</th>
            <th>History</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(a, i) in completed" :key="a.id">
            <td>{{ i + 1 }}</td>
            <td>{{ a.patient }}</td>
            <td>{{ a.doctor }}</td>
            <td>{{ a.department }}</td>
            <td>
              <button class="btn btn-sm btn-outline-info" @click="viewHistory(a.patient_id)">
                View
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</div>
`,
data() {
    return {
      doctors: [],
      patients: [],
      appointments: [],
      completed: [],
      showAddDept: false,
      newDepartment: ""
    };
  },

  mounted() {
    this.fetchAll();
  },
  methods : {
    fetchAll() {
        console.log("fetch all is called")
        fetch("/d/doctors", {
          method: "GET",
          headers: { "Content-Type": "application/json", "Authentication-Token" : localStorage.getItem('token')},
        })
            .then(res => res.json())
            .then(data => {
            this.doctors = data;
            });

        fetch("/p/patients", {
          method: "GET",
          headers: { "Content-Type": "application/json", "Authentication-Token" : localStorage.getItem('token')},
        })
            .then(res => res.json())
            .then(data => {
            this.patients = data;
            });

        fetch("/a/appointments", {
          method: "GET",
          headers: { "Content-Type": "application/json", "Authentication-Token" : localStorage.getItem('token')},
        })
            .then(res => res.json())
            .then(data => {
            this.appointments = data;
            });
        fetch("/a/appointments/completed", {
          method: "GET",
          headers: { "Content-Type": "application/json", "Authentication-Token" : localStorage.getItem('token')},
        })
            .then(res => res.json())
            .then(data => {
            this.completed = data;
            });
    },
    viewHistory(patientId) {
      this.$router.push(`/patienthistory/${patientId}`)
    },
      /* ---------------- DOCTORS ---------------- */

    deleteDoctor(id) {
      if (!confirm("Are you sure you want to delete this doctor?")) return;

      fetch(`/d/doctor/${id}`, {
        method: "DELETE",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(() => {
          this.fetchAll(); // refresh UI
        });
    },
    blacklistDoctor(id) {
      if (!confirm("Blacklist this doctor?")) return;

      fetch(`/d/doctor/${id}/blacklist`, {
        method: "PATCH",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(res => res.json())
      .then(() => {
        this.fetchAll();
      });
    },
      /* ---------------- PATIENTS ---------------- */

    deletePatient(id) {
      if (!confirm("Are you sure you want to delete this patient?")) return;

      fetch(`/p/patient/${id}`, {
        method: "DELETE",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(() => {
          this.fetchAll();
        });
    },
    blacklistPatient(id) {
      if (!confirm("Blacklist this patient?")) return;

      fetch(`/p/patient/${id}/blacklist`, {
        method: "PATCH",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(() => {
          this.fetchAll();
        });
    },
    unblockDoctor(id) {
      fetch(`/d/doctor/${id}/unblock`, {
        method: "PATCH",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(() => this.fetchAll());
    },

    unblockPatient(id) {
      fetch(`/p/patient/${id}/unblock`, {
        method: "PATCH",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(() => this.fetchAll());
    },
    createDoctor() {
      this.$router.push("/create");
    },
    Department() {
      this.$router.push("/department");
    },
    editDoctor(id) {
      this.$router.push(`/editdoc/${id}`);
    },
    editPatient(id) {
      this.$router.push(`/editpatient/${id}`)
    },
    goSearch() {
      this.$router.push("/search");
    },
    goSummary() {
      this.$router.push("/summary")
    }
  }
};
