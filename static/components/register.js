export default {
    template: `<div style="background-image: url('/static/stethos.jpg');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;">

  <div class="card p-4" style="width: 420px; background-color: #e6f2ff; border-radius: 15px;">
    <h3 class="text-center mb-4">Register</h3>

    <!-- Row 1: Name & Username -->
    <div class="row">
      <div class="col-md-6 mb-3">
        <label for="name" class="form-label">Name</label>
        <input
          type="text"
          id="name"
          class="form-control"
          v-model="formData.name"
        >
      </div>

      <div class="col-md-6 mb-3">
        <label for="username" class="form-label">Username</label>
        <input
          type="text"
          id="username"
          class="form-control"
          v-model="formData.username"
        >
      </div>
    </div>

    <!-- Row 2: Email (full width) -->
    <div class="mb-3">
      <label for="email" class="form-label">Email</label>
      <input
        type="email"
        id="email"
        class="form-control"
        v-model="formData.email"
      >
    </div>

    <!-- Row 3: DOB & Gender -->
    <div class="row">
      <div class="col-md-6 mb-3">
        <label for="dob" class="form-label">Date of Birth</label>
        <input
          type="date"
          id="dob"
          class="form-control"
          v-model="formData.dob"
        >
      </div>

      <div class="col-md-6 mb-3">
        <label for="gender" class="form-label">Gender</label>
        <select
          id="gender"
          class="form-select"
          v-model="formData.gender"
        >
          <option disabled value="">Select</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>
    </div>

    <!-- Row 4: Password -->
    <div class="mb-4">
      <label for="password" class="form-label">Password</label>
      <input
        type="password"
        id="password"
        class="form-control"
        v-model="formData.password"
      >
    </div>

    <div class="d-flex flex-column align-items-center">
      <button class="btn btn-success px-4 mb-2" @click="addUser">
        Register
      </button>
      <router-link to="/login">Login</router-link>
    </div>

  </div>
</div>`,
    data: function() {
        return {
            formData:{
                email: "",
                password: "",
                username: "",
                name:"",
                dob:"",
                gender:""
            } 
        }
    },
    methods:{
        addUser: function(){
            fetch('/auto/register', {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify(this.formData) // the content goes to backend as JSON string
            })
            .then(response => response.json())
            .then(data => {
                alert(data.message)
                this.$router.push('/login')
            })

        }
      }
}