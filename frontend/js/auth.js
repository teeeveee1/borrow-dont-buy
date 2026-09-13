document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            try {
                const data = await apiRequest("/auth/login", {
                    method: "POST",
                    body: JSON.stringify({
                        email,
                        password
                    })
                });

                localStorage.setItem("token", data.token);

                if (data.user) {
                    localStorage.setItem(
                        "user",
                        JSON.stringify(data.user)
                    );
                }

                window.location.href = "dashboard.html";

            } catch (error) {
                showMessage(error.message, "error");
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            try {
                await apiRequest("/auth/register", {
                    method: "POST",
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                });

                showMessage(
                    "Account created successfully. You can now log in.",
                    "success"
                );

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1200);

            } catch (error) {
                showMessage(error.message, "error");
            }
        });
    }
});

function showMessage(text, type) {
    const box = document.getElementById("message");

    if (!box) {
        alert(text);
        return;
    }

    box.textContent = text;
    box.className = type;
}