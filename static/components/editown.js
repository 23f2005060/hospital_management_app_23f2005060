export default {
  template: `
  <div class="container py-4">
    <div class="card shadow-sm p-4 mx-auto" style="max-width: 500px;">

      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5>Edit Profile</h5>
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
    }
  },
  mounted() {
    this.fetchProfile()
  },
  methods: {
    fetchProfile() {
      fetch("/p/me", {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
        .then(r => r.json())
        .then(d => {
          this.form.name = d.name
          this.form.dob = d.dob
          this.form.gender = d.gender
        })
    },
    save() {
      fetch("/p/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify(this.form)
      })
        .then(r => r.json())
        .then(() => {
          alert("Profile updated")
          this.$router.push("/patient")
        })
    },
    goBack() {
      this.$router.push("/patient")
    }
  }
}
