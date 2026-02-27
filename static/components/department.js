export default {
  template: `
<div class="container mt-4">

  <!-- Header -->
  <div class="d-flex justify-content-between align-items-center mb-4">
    <h4>Departments</h4>
    <div>
      <button class="btn btn-secondary me-2" @click="$router.push('/admin')">
        Back
      </button>
      <logout></logout>
    </div>
  </div>

  <!-- Department Table -->
  <div class="card mb-4 shadow-sm">
    <div class="card-body p-0">
      <table class="table mb-0">
        <thead class="table-light">
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th style="width:180px">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in departments" :key="d.id">
            <td>{{ d.name }}</td>
            <td>{{ d.description }}</td>
            <td>
              <button class="btn btn-success btn-sm me-2" @click="viewDepartment(d.id)">
                View
              </button>
              <button
                class="btn btn-danger btn-sm"
                @click="deleteDepartment(d.id)">
                Delete
              </button>
            </td>
          </tr>
          <tr v-if="departments.length === 0">
            <td colspan="3" class="text-center text-muted">
              No departments found
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <div class="container mt-5">
  <div class="row justify-content-center">
    <div class="col-12 col-sm-10 col-md-6 col-lg-4">
      
      <!-- Add Department -->
      <div class="card shadow-sm">
        <div class="card-body">
          <h5 class="mb-3 text-center">Add Department</h5>

          <div class="mb-3">
            <label class="form-label">Name</label>
            <input
              v-model="newDept.name"
              class="form-control"
              placeholder="Department name"
            >
          </div>

          <div class="mb-3">
            <label class="form-label">Description</label>
            <input
              v-model="newDept.description"
              class="form-control"
              placeholder="Short description"
            >
          </div>

          <div class="d-flex justify-content-between">
            <button class="btn btn-primary" @click="saveDepartment">
              Save
            </button>
            <button class="btn btn-outline-danger" @click="resetForm">
              Cancel
            </button>
          </div>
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
      newDept: {
        name: "",
        description: ""
      }
    };
  },

  mounted() {
    this.fetchDepartments();
  },

  methods: {
    fetchDepartments() {
      fetch("/dp/departments", {
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(data => {
          this.departments = data;
        });
    },

    saveDepartment() {
      if (!this.newDept.name) return;

      fetch("/dp/departments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify(this.newDept)
      })
        .then(res => res.json())
        .then(data => {
          alert(data["message"]);
          this.fetchDepartments();
          this.resetForm();
        });
    },

    deleteDepartment(id) {
      if (!confirm("Delete this department?")) return;

      fetch(`/dp/departments/${id}`, {
        method: "DELETE",
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(() => this.fetchDepartments());
    },
    viewDepartment(deptId) {
        this.$router.push(`/patient/departments/${deptId}`)
    },
    resetForm() {
      this.newDept.name = "";
      this.newDept.description = "";
    }
  }
};
