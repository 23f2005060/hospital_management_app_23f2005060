export default {
  template: `
  <div class="container py-4">
    <div class="card shadow-sm p-4 mx-auto" style="max-width: 700px">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4>Add a new Doctor</h4>
        <button class="btn btn-outline-secondary btn-sm" @click="goBack">
          Back
        </button>
      </div>

      <form @submit.prevent="submit">
        <div class="row mb-3">
          <div class="col">
            <label>Email</label>
            <input v-model="form.email" class="form-control" required />
          </div>
          <div class="col">
            <label>Username</label>
            <input v-model="form.username" class="form-control" required />
          </div>
        </div>

        <div class="row mb-3">
          <div class="col">
            <label>Password</label>
            <input type="password" v-model="form.password" class="form-control" required />
          </div>
          <div class="col">
            <label>Name</label>
            <input v-model="form.doctor_name" class="form-control" required />
          </div>
        </div>

        <div class="row mb-3">
          <div class="col">
            <label>Qualification</label>
            <input v-model="form.qualification" class="form-control" required />
          </div>
          <div class="col">
            <label>Experience</label>
            <input v-model="form.experience" class="form-control" required />
          </div>
        </div>

        <div class="mb-4">
          <label>Select Department</label>
          <select v-model="form.department_id" class="form-select" required>
            <option disabled value="">-- Select --</option>
            <option
              v-for="d in departments"
              :key="d.id"
              :value="d.id"
            >
              {{ d.name }}
            </option>
          </select>
        </div>

        <div class="d-flex gap-2">
          <button class="btn btn-primary">Add</button>
          <button type="button" class="btn btn-danger" @click="goBack">
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
  `,

  data() {
    return {
      departments: [],
      form: {
        email: "",
        username: "",
        password: "",
        doctor_name: "",
        department_id: "",
        qualification: "",
        experience: ""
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
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(data => {
          this.departments = data;
        });
    },

    submit() {
      fetch("/d/api/doctors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify(this.form)
      })
        .then(res => res.json())
        .then(() => {
          alert("Doctor created successfully");
          this.$router.push("/admin");
        });
    },

    goBack() {
      this.$router.push("/admin");
    }
  }
};
