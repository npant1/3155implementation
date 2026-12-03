const professorSessionKey = "campus-research-professor";
const studentSessionKey = "campus-research-student";
const isProfessor = sessionStorage.getItem(professorSessionKey) === "professor";
const isStudent = sessionStorage.getItem(studentSessionKey) === "student";
if (!isProfessor && !isStudent) {
  window.location.replace("index.html");
} else {
  const menuButton = document.querySelector("#menu-button");
  const closeMenuButton = document.querySelector("#close-menu");
  const menu = document.querySelector("#explore-menu");
  const professorMenu = document.querySelector("#professor-menu-links");
  const studentMenu = document.querySelector("#student-menu-links");
  const backButton = document.querySelector(".back-button");
  menu.setAttribute("aria-label", isStudent ? "Student navigation" : "Professor navigation");

  if (isStudent) {
    professorMenu.hidden = true;
    studentMenu.hidden = false;
    backButton.href = new URLSearchParams(window.location.search).get("returnTo") === "student-opportunity"
      ? "index.html#opportunity-1"
      : "index.html#home";
  }

  function setMenuOpen(isOpen) {
    menu.hidden = !isOpen;
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Menu open" : "Open menu");
    (isOpen ? closeMenuButton : menuButton).focus();
  }

  menuButton.addEventListener("click", () => setMenuOpen(menu.hidden));
  closeMenuButton.addEventListener("click", () => setMenuOpen(false));
  document.querySelectorAll(".logout").forEach((button) => button.addEventListener("click", () => {
    sessionStorage.removeItem(professorSessionKey);
    sessionStorage.removeItem(studentSessionKey);
    window.location.replace("index.html");
  }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) setMenuOpen(false);
  });
}
