export default {
    template : `
      <div style="background-image: url('/static/stethos.jpg');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;">
    <div style="text-align: center;
        padding: 40px;
        background-color: rgba(255, 255, 255, 0.8);
        border-radius: 12px;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);">
      <h3 style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          font-style: italic;
          font-weight: 600;
          color: #007bff;">Welcome to Hospital Management System</h3>

      <div style="margin-top: 25px;">
        <button @click="gologin" class="btn btn-primary"
        style="padding: 10px 30px; margin-right: 15px; border-radius: 12px;">
        Login</button>
        <button @click="goregister" class="btn btn-success" style="padding: 10px 30px; border-radius: 12px;">
          Register
        </button>
      </div>
    </div>
  </div>`,
  methods : {
    gologin() {
        this.$router.push('/login');
        },
    goregister() {
        this.$router.push('/register');
        }
    }
}