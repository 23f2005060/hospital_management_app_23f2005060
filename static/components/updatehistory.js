export default {
  template: `
  <div class="container mt-5">
    <div class="card p-4">
      <h4 class="mb-4 text-primary">Update Patient History</h4>

      <div class="row mb-3">
        <div class="col-md-6">
          <label>Visit Type</label>
          <select v-model="form.visit" class="form-control">
            <option value="INPERSON">In person</option>
            <option value="ONLINE">Online</option>
          </select>
        </div>

        <div class="col-md-6">
          <label>Tests Done</label>
          <input v-model="form.tests" class="form-control" />
        </div>
      </div>

      <div class="row mb-3">
        <div class="col-md-6">
          <label>Diagnosis</label>
          <input v-model="form.diagnosis" class="form-control" />
        </div>

        <div class="col-md-6">
          <label>Prescription</label>
          <input v-model="form.prescription" class="form-control" />
        </div>
      </div>

      <div class="mb-4">
        <label>Medicines</label>
        <input v-model="form.medicine" class="form-control" />
      </div>

      <div class="d-flex justify-content-end gap-3 mt-4">
        <button class="btn btn-primary px-4" @click="save">
            Save
        </button>
        <button class="btn btn-outline-secondary px-4" @click="$router.back()">
            Cancel
        </button>
      </div>

    </div>
  </div>
  `,

  data() {
    return {
      form: {
        visit: "INPERSON",
        tests: "",
        diagnosis: "",
        prescription: "",
        medicine: ""
      }
    }
  },

  methods: {
    save() {
      fetch(`/a/appointments/${this.$route.params.appointmentId}/treatment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authentication-Token": localStorage.getItem("token")
        },
        body: JSON.stringify(this.form)
      })
      .then(r => r.json())
      .then(() => {
        alert("Treatment saved successfully")
        this.$router.push("/doctor")
      })
    }
  }
}
