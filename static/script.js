import home from './components/home.js'
import login from './components/login.js'
import register from './components/register.js'
import admin from './components/admin.js'
import doctor from './components/doctor.js'
import patient from './components/patient.js'
import Logout from "./components/logout.js"
import create from "./components/create.js"
import department from './components/department.js'
import editdoc from './components/editdoc.js'
import editpatient from './components/editpat.js'
import setavailability from './components/setavailability.js'
import editown from './components/editown.js'
import departmentdoctor from './components/departmentdoctor.js'
import bookappointment from './components/bookappointment.js'
import updatehistory from './components/updatehistory.js'
import patienthistory from './components/patienthistory.js'
import search from './components/search.js'
import searchdoctor from './components/searchdoctor.js'
import Summary from './components/summary.js'


Vue.component("logout", Logout)

const route = [
    {path:'/', component: home},
    {path:'/login', component: login},
    {path:'/register', component: register},
    {path:'/admin', component: admin},
    {path:'/doctor', component: doctor},
    {path:'/patient', component: patient},
    {path:'/create', component: create},
    {path:'/department', component: department},
    { path: "/editdoc/:id", component: editdoc },
    { path: "/editpatient/:id", component: editpatient },
    { path: "/setavailabilty", component: setavailability},
    { path: "/patient/edit", component: editown},
    {path: "/patient/departments/:id", component: departmentdoctor},
    {path: "/patient/doctors/:doctorId/availability", component: bookappointment},
    {path: "/updatehistory/:appointmentId", component: updatehistory},
    {path: "/patienthistory/:patientId", component: patienthistory},
    {path: "/search", component: search},
    {path: "/patient/searchdoctor", component: searchdoctor},
    {path: "/summary", component: Summary}
]

const router = new VueRouter({
    routes: route
})

const app = new Vue({
    el : "#app",
    router: router
})