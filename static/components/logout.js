export default {
  name: "Logout",
  template: `
    <button v-if="isAuthenticated" @click="logout" class="logout-btn">
      Logout
    </button>
  `,
  computed: {
    isAuthenticated() {
      return localStorage.getItem("isAuthenticated")
    }
  },
  methods: {
    logout() {
      fetch("/logout", {
        method: "GET",
        credentials: "include" // important for session cookie
      })
      .then(() => {
        // clear frontend auth state
        localStorage.removeItem("isAuthenticated")
        alert("logged out successfully!")
        // redirect to login view
        this.$router.push("/login")
      })
      .catch(err => {
        console.error("Logout failed:", err)
      })
    }
  }
}
