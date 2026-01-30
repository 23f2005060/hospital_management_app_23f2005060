export default {
  template: `
  <div class="container mt-4">

    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3>Patient History</h3>
      <button class="btn btn-outline-primary" v-if = "role ==='patient'" @click = "csvExport">
        export csv
      </button>
      <button class="btn btn-outline-primary"
              @click="$router.back()">
        Back
      </button>
    </div>

    <p v-if="patient">
      <strong>Name:</strong> {{ patient.name }}
      &nbsp; | &nbsp;
      <strong>Age:</strong> {{ patient.age }}
      &nbsp; | &nbsp;
      <strong>Gender:</strong> {{ patient.gender }}
    </p>

    <table class="table table-bordered mt-3">
      <thead class="table-light">
        <tr>
          <th>Date</th>
          <th>Visit Type</th>
          <th>Doctor</th>
          <th>Department</th>
          <th>Tests</th>
          <th>Diagnosis</th>
          <th>Prescription</th>
          <th>Medicines</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="t in treatments" :key="t.appointment_id">
          <td>{{ t.date }}</td>
          <td>{{ t.treatment.visit }}</td>
          <td>{{ t.doctor.name }}</td>
          <td>{{ t.department.name }}</td>
          <td>{{ t.treatment.tests }}</td>
          <td>{{ t.treatment.diagnosis }}</td>
          <td>{{ t.treatment.prescription }}</td>
          <td>{{ t.treatment.medicine }}</td>
        </tr>

        <tr v-if="treatments.length === 0">
          <td colspan="8" class="text-center text-muted">
            No completed treatments found
          </td>
        </tr>
      </tbody>
    </table>

  </div>
  `,

  data() {
    return {
      role: JSON.parse(localStorage.getItem("role")),
      patient: null,
      treatments: []
    }
  },

  mounted() {
    this.loadHistory()
  },

  methods: {
    loadHistory() {
      fetch(`/p/patients/${this.$route.params.patientId}/treatments`, {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }
      })
      .then(r => r.json())
      .then(data => {
        this.patient = data.patient
        this.treatments = data.completed_treatments
      })
    },
    csvExport() {
      fetch('/bt/export', {
        headers: {
          "Authentication-Token": localStorage.getItem("token")
        }})
        .then(r => r.json()).then(data => {
          window.location.href = `/bt/csv_result/${data.id}`
        })
    }
  }
}
