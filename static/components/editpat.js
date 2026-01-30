export default {
  template: `
  <div class="container py-4">
    <div class="card shadow-sm p-4 mx-auto" style="max-width: 500px;">
      
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5>Edit Patient</h5>
        <button class="btn btn-outline-secondary btn-sm" @click="goBack">
          Back
        </button>
      </div>

      <div class="mb-3">
        <label class="form-label">Name</label>
        <input v-model="form.name" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Date of Birth</label>
        <input type="date" v-model="form.dob" class="form-control">
      </div>

      <div class="mb-4">
        <label class="form-label">Gender</label>
        <select v-model="form.gender" class="form-select">
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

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
      form: {
        name: "",
        dob: "",
        gender: ""
      }
    };
  },
  mounted() {
    this.fetchPatient();
  },
  methods: {
    fetchPatient() {
      fetch(`/p/patient/${this.$route.params.id}`, {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(res => res.json())
        .then(data => {
          this.form.name = data.name;
          this.form.dob = data.dob;
          this.form.gender = data.gender;
        });
    },
    save() {
      fetch(`/p/patient/${this.$route.params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify(this.form)
      })
        .then(res => res.json())
        .then(() => {
          alert("Patient updated");
          this.$router.push("/admin");
        });
    },
    goBack() {
      this.$router.push("/admin");
    }
  }
};
