if (sessionStorage.getItem("campus-research-professor") !== "professor") {
        window.location.replace("index.html");
      } else {
        (() => {
        const storageKey = "professor-research-posts";
        const researchAreas = [
          "Artificial Intelligence",
          "Biology",
          "Biomedical Engineering",
          "Chemistry",
          "Climate Science",
          "Computer Science",
          "Computer Vision",
          "Data Science",
          "Economics",
          "Electrical Engineering",
          "Environmental Science",
          "Human-Computer Interaction",
          "Machine Learning",
          "Materials Science",
          "Mathematics",
          "Neuroscience",
          "Physics",
          "Robotics",
          "Social Sciences"
        ];

        const byId = (id) => document.getElementById(id);
        const notice = byId("notice");
        const postsView = byId("posts-view");
        const builderView = byId("builder-view");
        const postList = byId("post-list");
        const form = byId("post-form");
        const researchInput = byId("research-area");
        const optionList = byId("research-options");
        const searchInput = byId("post-search");
        let selectedResearchArea = "";
        let editingPostId = null;
        let editingPostStatus = null;
        let posts = [];

        function showNotice(message, isError = false) {
          notice.textContent = message;
          notice.classList.toggle("error", isError);
        }

        function loadPosts() {
          let stored;
          try {
            stored = localStorage.getItem(storageKey);
          } catch {
            showNotice("Your browser blocked local storage. Posts cannot be loaded or saved in this browser.", true);
            return [];
          }

          if (stored === null) return [];
          try {
            const parsed = JSON.parse(stored);
            if (!Array.isArray(parsed)) throw new TypeError("Saved posts are not a list.");
            return parsed;
          } catch {
            showNotice("Saved posts could not be read. Clear this site's saved data before creating new posts.", true);
            return [];
          }
        }

        function persistPosts(nextPosts) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(nextPosts));
          } catch {
            showNotice("This post could not be saved. Check your browser storage settings and available space, then try again.", true);
            return false;
          }
          posts = nextPosts;
          return true;
        }

        function setView(view) {
          const showingBuilder = view === "builder";
          postsView.hidden = showingBuilder;
          builderView.hidden = !showingBuilder;
          byId("nav-posts").setAttribute("aria-current", showingBuilder ? "false" : "page");
          if (showingBuilder) {
            byId("nav-posts").removeAttribute("aria-current");
            byId("nav-create").setAttribute("aria-current", "page");
            byId("builder-heading").focus();
          } else {
            byId("nav-create").removeAttribute("aria-current");
            byId("nav-posts").setAttribute("aria-current", "page");
            byId("posts-heading").focus();
          }
        }

        function renderPosts() {
          postList.replaceChildren();
          const query = searchInput.value.trim().toLocaleLowerCase();
          const visiblePosts = posts.filter((post) => {
            const text = [post.title, post.description, post.researchArea, post.status].join(" ").toLocaleLowerCase();
            return text.includes(query);
          });

          if (visiblePosts.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            const heading = document.createElement("strong");
            const message = document.createElement("p");
            const action = document.createElement("button");
            heading.textContent = query ? "No matching posts" : "No posts yet";
            message.textContent = query
              ? "Try a different search, or clear the search field."
              : "Create a research opportunity and save it as a draft or publish it.";
            empty.append(heading, message);
            if (!query) {
              action.className = "button button-primary button-compact";
              action.type = "button";
              action.textContent = "Create your first post";
              action.addEventListener("click", startNewPost);
              empty.append(action);
            }
            postList.append(empty);
            return;
          }

          for (const post of visiblePosts) {
            const card = document.createElement("article");
            card.className = "post-card";
            const top = document.createElement("div");
            top.className = "post-card-top";
            const title = document.createElement("h2");
            title.textContent = post.title || "Untitled draft";
            const badge = document.createElement("span");
            badge.className = `status-badge${post.status === "Published" ? " published" : ""}`;
            badge.textContent = post.status;
            top.append(title, badge);
            card.append(top);

            if (post.description) {
              const description = document.createElement("p");
              description.textContent = post.description;
              card.append(description);
            }

            const meta = document.createElement("div");
            meta.className = "post-meta";
            for (const value of [
              post.researchArea,
              post.duration,
              post.hoursPerWeek ? `${post.hoursPerWeek} per week` : "",
              post.deadline ? `Deadline: ${post.deadline}` : ""
            ]) {
              if (!value) continue;
              const item = document.createElement("span");
              item.textContent = value;
              meta.append(item);
            }
            if (meta.childElementCount > 0) card.append(meta);

            const actions = document.createElement("div");
            actions.className = "card-actions";
            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "button button-compact";
            editButton.textContent = post.status === "Draft" ? "Continue editing draft" : "Edit post";
            editButton.addEventListener("click", () => editPost(post.id));
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "button button-danger button-compact";
            deleteButton.textContent = "Delete post";
            deleteButton.addEventListener("click", () => deletePost(post.id));
            actions.append(editButton, deleteButton);
            card.append(actions);
            postList.append(card);
          }
        }

        function deletePost(id) {
          const post = posts.find((item) => item.id === id);
          if (!post) return;
          const title = post.title || "Untitled draft";
          if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;

          if (!persistPosts(posts.filter((item) => item.id !== id))) return;
          renderPosts();
          showNotice(`"${title}" was deleted.`);
        }

        function resetForm() {
          form.reset();
          selectedResearchArea = "";
          editingPostId = null;
          editingPostStatus = null;
          closeResearchOptions();
          byId("builder-status").textContent = "Draft";
          byId("builder-status").classList.remove("published");
          byId("save-draft").textContent = "Save draft";
          byId("save-draft").dataset.action = "save";
          form.querySelector('[type="submit"]').textContent = "Publish post";
          byId("builder-heading").nextElementSibling.textContent = "Create a research opportunity for students.";
        }

        function startNewPost() {
          resetForm();
          showNotice("");
          setView("builder");
        }

        function editPost(id) {
          const post = posts.find((item) => item.id === id);
          if (!post || !["Draft", "Published"].includes(post.status)) return;
          resetForm();
          editingPostId = post.id;
          editingPostStatus = post.status;
          byId("post-title").value = post.title || "";
          byId("post-description").value = post.description || "";
          byId("research-area").value = post.researchArea || "";
          selectedResearchArea = post.researchArea || "";
          byId("responsibilities").value = (post.responsibilities || []).join("\n");
          byId("goals").value = (post.goals || []).join("\n");
          byId("prerequisites").value = (post.prerequisites || []).join("\n");
          byId("duration").value = post.duration || "";
          byId("hours-per-week").value = post.hoursPerWeek || "";
          byId("deadline").value = post.deadline || "";
          byId("builder-status").textContent = post.status;
          byId("builder-status").classList.toggle("published", post.status === "Published");
          byId("builder-heading").nextElementSibling.textContent = "Edit your research opportunity.";
          if (post.status === "Published") {
            byId("save-draft").textContent = "Cancel";
            byId("save-draft").dataset.action = "cancel";
            form.querySelector('[type="submit"]').textContent = "Save changes";
          }
          showNotice("");
          setView("builder");
        }

        function getFormPost(status) {
          const value = (name) => form.elements.namedItem(name).value.trim();
          const lines = (name) => value(name).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
          return {
            id: editingPostId || crypto.randomUUID(),
            title: value("title"),
            description: value("description"),
            researchArea: selectedResearchArea,
            responsibilities: lines("responsibilities"),
            goals: lines("goals"),
            prerequisites: lines("prerequisites"),
            duration: value("duration"),
            hoursPerWeek: value("hoursPerWeek"),
            deadline: value("deadline"),
            status,
            updatedAt: new Date().toISOString()
          };
        }

        function savePost(status) {
          if (editingPostStatus === "Published") status = "Published";
          if (status === "Published") {
            for (const field of form.querySelectorAll("[required]")) {
              field.setCustomValidity("");
              if (field.value.trim() === "") field.setCustomValidity("Please complete this required field.");
            }
            if (!selectedResearchArea) {
              researchInput.setCustomValidity("Choose a research area from the suggestions.");
            }
            if (!form.reportValidity()) return;
          }

          const post = getFormPost(status);
          const nextPosts = editingPostId
            ? posts.map((item) => item.id === editingPostId ? post : item)
            : [post, ...posts];
          if (!persistPosts(nextPosts)) return;

          const wasEditing = Boolean(editingPostId);
          resetForm();
          searchInput.value = "";
          renderPosts();
          setView("posts");
          showNotice(status === "Published"
            ? wasEditing
              ? "Changes saved. Your post remains published in your posts list."
              : "Post published locally. It is now in your posts list."
            : "Draft saved. You can continue editing it from your posts list.");
        }

        function cancelPublishedEdit() {
          resetForm();
          renderPosts();
          setView("posts");
          showNotice("");
        }

        function renderResearchOptions(activeIndex = -1) {
          const query = researchInput.value.trim().toLocaleLowerCase();
          const matches = researchAreas.filter((area) => area.toLocaleLowerCase().includes(query));
          optionList.replaceChildren();
          if (matches.length === 0) {
            const empty = document.createElement("li");
            empty.className = "option-empty";
            empty.textContent = "No matching research areas.";
            optionList.append(empty);
          } else {
            matches.forEach((area, index) => {
              const item = document.createElement("li");
              item.setAttribute("role", "presentation");
              const option = document.createElement("button");
              option.type = "button";
              option.id = `research-option-${index}`;
              option.setAttribute("role", "option");
              option.setAttribute("aria-selected", String(index === activeIndex));
              option.textContent = area;
              option.addEventListener("mousedown", (event) => event.preventDefault());
              option.addEventListener("click", () => chooseResearchArea(area));
              item.append(option);
              optionList.append(item);
            });
          }
          optionList.hidden = false;
          researchInput.setAttribute("aria-expanded", "true");
        }

        function closeResearchOptions() {
          optionList.hidden = true;
          researchInput.setAttribute("aria-expanded", "false");
          researchInput.removeAttribute("aria-activedescendant");
        }

        function chooseResearchArea(area) {
          selectedResearchArea = area;
          researchInput.value = area;
          researchInput.setCustomValidity("");
          closeResearchOptions();
        }

        byId("create-post").addEventListener("click", startNewPost);
        byId("nav-create").addEventListener("click", startNewPost);
        byId("nav-posts").addEventListener("click", () => {
          showNotice("");
          renderPosts();
          setView("posts");
        });
        byId("back-to-posts").addEventListener("click", () => {
          showNotice("");
          renderPosts();
          setView("posts");
        });
        byId("save-draft").addEventListener("click", () => {
          if (byId("save-draft").dataset.action === "cancel") {
            cancelPublishedEdit();
            return;
          }
          savePost("Draft");
        });
        form.addEventListener("submit", (event) => {
          event.preventDefault();
          savePost("Published");
        });
        searchInput.addEventListener("input", renderPosts);

        researchInput.addEventListener("input", () => {
          selectedResearchArea = "";
          researchInput.setCustomValidity("Choose a research area from the suggestions.");
          renderResearchOptions();
        });
        researchInput.addEventListener("focus", () => renderResearchOptions());
        researchInput.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            closeResearchOptions();
            return;
          }
          const options = [...optionList.querySelectorAll('[role="option"]')];
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const current = options.findIndex((option) => option.getAttribute("aria-selected") === "true");
            const next = event.key === "ArrowDown"
              ? Math.min(current + 1, options.length - 1)
              : current <= 0 ? options.length - 1 : current - 1;
            renderResearchOptions(next);
            const active = optionList.querySelector('[aria-selected="true"]');
            if (active) researchInput.setAttribute("aria-activedescendant", active.id);
            return;
          }
          if (event.key === "Enter" && !optionList.hidden && options.length > 0) {
            const selected = options.find((option) => option.getAttribute("aria-selected") === "true");
            if (selected) {
              event.preventDefault();
              chooseResearchArea(selected.textContent);
            }
          }
        });
        document.addEventListener("click", (event) => {
          if (!event.target.closest(".research-picker")) closeResearchOptions();
        });

        posts = loadPosts();
        renderPosts();
      })();
      }
