const professorSessionKey = "campus-research-professor";
      if (sessionStorage.getItem(professorSessionKey) !== "professor") {
        window.location.replace("index.html");
      }

      const menuButton = document.querySelector(".menu-button");
      const closeMenuButton = document.querySelector(".close-menu");
      const menu = document.querySelector("#explore-menu");

      function logOutProfessor() {
        sessionStorage.removeItem(professorSessionKey);
        window.location.replace("index.html");
      }

      function setMenuOpen(isOpen) {
        menu.hidden = !isOpen;
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Menu open" : "Open menu");
        (isOpen ? closeMenuButton : menuButton).focus();
      }

      menuButton.addEventListener("click", () => {
        setMenuOpen(menu.hidden);
      });

      closeMenuButton.addEventListener("click", () => {
        setMenuOpen(false);
      });

      menu.addEventListener("click", (event) => {
        const link = event.target.closest("[data-target]");
        if (link) {
          setMenuOpen(false);
          if (link.dataset.target === "logout") {
            logOutProfessor();
          } else if (link.dataset.target === "applicants") {
            window.location.href = "applicants.html";
          } else {
            document.getElementById(link.dataset.target).focus();
          }
        }
      });

      document.querySelector("#applicants").addEventListener("click", () => {
        window.location.href = "applicants.html";
      });

      document.querySelector("#profile").addEventListener("click", () => {
        window.location.href = "professor-profile.html";
      });

      document.querySelector("#professor-posts").addEventListener("click", () => {
        window.location.href = "professor-posts.html";
      });

      document.querySelector("#professor-logout").addEventListener("click", logOutProfessor);

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !menu.hidden) {
          setMenuOpen(false);
        }
      });
