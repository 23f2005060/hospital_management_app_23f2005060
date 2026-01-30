export default {
  template: `
  <div class="container py-4">
    <div class="card shadow-sm p-4">

      <!-- Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4>Edit Doctor</h4>
        <button class="btn btn-outline-secondary btn-sm" @click="goBack">
          Back
        </button>
      </div>

      <!-- Form -->
      <div class="mb-3">
        <label class="form-label">Name</label>
        <input
          v-model="form.name"
          class="form-control"
          placeholder="Doctor name"
        />
      </div>

      <div class="mb-4">
        <label class="form-label">Department</label>
        <select v-model="form.dept_id" class="form-select">
          <option disabled value="">Select department</option>
          <option
            v-for="d in departments"
            :key="d.id"
            :value="d.id"
          >
            {{ d.name }}
          </option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label">Qualification</label>
        <input
          v-model="form.qualification"
          class="form-control"
          placeholder="qualification"
        />
      </div>
      <div class="mb-3">
        <label class="form-label">Experience</label>
        <input
          v-model="form.experience"
          class="form-control"
          placeholder="experience"
        />
      </div>

      <!-- Actions -->
      <div class="d-flex gap-2">
        <button class="btn btn-success" @click="save">
          Save
        </button>
        <button class="btn btn-danger" @click="goBack">
          Cancel
        </button>
      </div>

    </div>
  </div>
  `,

  data() {
    return {
      doctorId: null,
      form: {
        name: "",
        dept_id: "",
        qualification: "",
        experience: ""
      },
      departments: []
    };
  },

  mounted() {
    this.doctorId = this.$route.params.id;
    this.fetchDoctor();
    this.fetchDepartments();
  },

  methods: {
    goBack() {
      this.$router.push("/admin");
    },

    fetchDoctor() {
      fetch(`/d/doctor/${this.doctorId}`, {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(data => {
          this.form.name = data.name;
          this.form.dept_id = data.dept_id;
          this.form.qualification = data.qualification;
          this.form.experience = data.experience;
        });
    },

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


    save() {
      fetch(`/d/doctor/${this.doctorId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify(this.form)
      })
        .then(res => res.json())
        .then(() => {
          alert("Doctor updated successfully");
          this.goBack();
        });
    }
  }
};
