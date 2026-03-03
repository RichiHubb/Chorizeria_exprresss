document.getElementById("darkToggle").addEventListener("click", function() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.setAttribute("data-theme", dark ? "light" : "dark");
    this.textContent = dark ? "🌙" : "☀️";
});