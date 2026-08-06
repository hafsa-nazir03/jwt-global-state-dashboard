import { store } from "./store.js";
const profileContent = document.getElementById("profile-content");
const emptyState = document.getElementById("empty-state");
//const token = localStorage.getItem("token");//local storage say lai rha hai saved token ko
const token = store.token;//dashboard directly token lai rha hai from store
//console.log(token);

if(!token){//agar token nhi milta hai to us ko wapis login par lai jao
    window.location.href = "index.html";
}
if (window.location.pathname.includes("dashboard.html")) {
    store.loading = true;//updating the loading state here.
document.getElementById("loading").style.display = "flex";
profileContent.style.display = "none";
emptyState.style.display = "none";
//agar token mil gya hai to profile ko request bhejo:
fetch("http://localhost:3000/profile", {//phir ham ny fetch kia backend say
    method: "GET",
    headers: {
        Authorization : `Bearer ${token}`
    }
})

.then(function(response) {
    return response.json();
})

 .then(function(data){

     if(!data.name){
        store.loading = false; //agar data nhi bhi aya tab bhi loading false hogi
        loading.style.display = "none";
        profileContent.style.display = "none";
        emptyState.style.display = "block";

        return;
    }
    store.loading = false;//data aagya hai to loading false hogaye
     store.user = data;//jo data aarha hai wapis wo asal main user ka data hai
    document.getElementById("loading").style.display = "none";
    profileContent.style.display = "block";
    document.getElementById("heading").innerHTML = `<h1>Welcome Back👋 ${store.user.name}</h1> `
    document.getElementById("user-info").innerHTML = `<p class="user-name" >Name : ${store.user.name}</p class="user-email" ><p>Email : ${store.user.email}</p>`
        console.log(store.user);
    })
    .catch(function(error){
        store.loading = false;
        document.getElementById("loading").style.display = "none";
        profileContent.style.display = "none";
        emptyState.style.display = "block";
        console.log(error);
    });
}

const logoutButton = document.getElementById("logout");
logoutButton.addEventListener("click", function(){
    localStorage.removeItem("token");
    window.location.href = "index.html";
})
