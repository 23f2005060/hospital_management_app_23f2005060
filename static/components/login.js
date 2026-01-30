export default {
    template: `<div style="background-image: url('/static/stethos.jpg');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;">
        <div class="card p-4" style="width: 300px; background-color: #e6f2ff; border-radius: 15px;">
      <h3 class="text-center mb-4">Login</h3>
      
      <div class="mb-3">
        <label for="username" class="form-label">username</label>
        <input type="text" id="username" class="form-control" v-model="formdata.username">
      </div>
      
      <div class="mb-4">
        <label for="password" class="form-label">password</label>
        <input type="password" id="password" class="form-control" v-model="formdata.password">
      </div>
      
      <div class="d-flex flex-column align-items-center">
        <button class="btn btn-success px-4 mb-2" @click="login">Login</button>
        <router-link to="/register">Register</router-link>
      </div>
    </div>
    </div>`,
    data: function(){
      return {
        formdata : {
          username : "",
          password : ""
        }
      }
    },
    methods: {
      login() {
        fetch("/auto/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(this.formdata)
        })
        .then(res => res.json())
        .then(data => {
          console.log(data)
          if (!data.success) {
            alert(data.message)
            return
          }

          localStorage.setItem("token", data['auth-token'])
          localStorage.setItem("id", JSON.stringify(data.id))
          localStorage.setItem("role", JSON.stringify(data.role))
          localStorage.setItem("username", JSON.stringify(data.username))
          localStorage.setItem("isAuthenticated", JSON.stringify(true))

          const dashboard = {
            admin: "/admin",
            doctor: "/doctor",
            patient: "/patient"
          }

          this.$router.push(dashboard[data.role])
        })
      }
    }
}