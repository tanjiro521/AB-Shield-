const form = document.getElementById("loginForm");
const responseMsg = document.getElementById("responseMsg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (res.ok) {
      responseMsg.style.color = "lightgreen";
      responseMsg.textContent = data.message;
    } else {
      responseMsg.style.color = "red";
      responseMsg.textContent = data.message;
    }
  } catch (error) {
    responseMsg.style.color = "red";
    responseMsg.textContent = "Server error!";
  }
});