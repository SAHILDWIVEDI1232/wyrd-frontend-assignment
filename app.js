
const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function formatDue(date) {
  const [, month, day] = date.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function renderRow(item, today, people) {
  const done = item.status === "done";
  const overdue = !done && item.due < today;

  const owners = item.owners
    .map((initials) => {
      const person = people.find(
        (p) => p.initials === initials
      );

      return person ? person.name : initials;
    })
    .join(" · ");

  return `
    <tr class="${done ? "is-done" : ""}">
      <td class="id">${escapeHtml(item.id)}</td>
      <td class="title">${escapeHtml(item.title)}</td>
      <td class="client">${escapeHtml(item.client)}</td>
      <td class="brand-cell">${escapeHtml(item.brand)}</td>
      <td class="type">${escapeHtml(item.type)}</td>
      <td>
        <span class="status ${escapeHtml(item.status)}">
          ${escapeHtml(STATUS_LABELS[item.status] || item.status)}
        </span>
      </td>
      <td>
        <span class="priority ${escapeHtml(item.priority)}">
          ${escapeHtml(item.priority)}
        </span>
      </td>
      <td class="owners">${escapeHtml(owners)}</td>
      <td class="due ${overdue ? "is-overdue" : ""}">
        ${formatDue(item.due)}
      </td>
    </tr>
  `;
}

async function main() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch("./data/work-items.json"),
      fetch("./data/people-and-clients.json"),
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Could not load project data.");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    const today = workData.today;
    const people = peopleData.people;

    let items = workData.items;

    // Overloaded state: 5 times the original data
    const params = new URLSearchParams(window.location.search);

    if (params.get("stress") === "5") {
      items = Array.from({ length: 5 }, (_, index) =>
        workData.items.map((item) => ({
          ...item,
          id: `${item.id}-${index + 1}`,
        }))
      ).flat();
    }

    const clients = peopleData.clients.map(
      (client) => client.name
    );

    const subtitle = document.getElementById("subtitle");
    const clientLinks = document.getElementById("client-links");

    subtitle.textContent =
      `${items.length} items across ${clients.length} clients`;

    clientLinks.innerHTML = clients
      .map((client) =>
        `<a class="nav-link" href="#">${escapeHtml(client)}</a>`
      )
      .join("");

    const searchInput = document.getElementById("search");
    const statusFilter = document.getElementById("status-filter");
    const rows = document.getElementById("rows");
    const emptyState = document.getElementById("empty-state");
    const themeToggle = document.getElementById("theme-toggle");

    let activeView = "all";
    let activeClient = "all";

    // Sidebar navigation
    const sidebarLinks = document.querySelectorAll(
      ".sidebar .nav-link"
    );

    function renderItems() {
      const search = searchInput.value.trim().toLowerCase();
      const status = statusFilter.value;

      const filteredItems = items.filter((item) => {
        const ownerNames = item.owners
          .map((initials) => {
            const person = people.find(
              (p) => p.initials === initials
            );

            return person ? person.name : initials;
          })
          .join(" ");

        const searchableText = [
          item.id,
          item.title,
          item.client,
          item.brand,
          item.type,
          ownerNames,
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(search);

        const matchesStatus =
          status === "all" || item.status === status;

        const matchesClient =
          activeClient === "all" ||
          item.client === activeClient;

        const matchesView =
          activeView === "all" ||
          (activeView === "shoots" &&
            item.type === "Shoot Prep") ||
          (activeView === "deliveries" &&
            item.type === "Final Delivery") ||
          (activeView === "post" &&
            item.type !== "Shoot Prep" &&
            item.type !== "Final Delivery");

        return (
          matchesSearch &&
          matchesStatus &&
          matchesClient &&
          matchesView
        );
      });

      rows.innerHTML = filteredItems
        .map((item) => renderRow(item, today, people))
        .join("");

      emptyState.hidden = filteredItems.length !== 0;
    }

    // Handle sidebar clicks
    sidebarLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();

        const label = link.textContent.trim();

        activeClient = "all";

        if (label === "All work") {
          activeView = "all";
        } else if (label === "Shoots") {
          activeView = "shoots";
        } else if (label === "Post") {
          activeView = "post";
        } else if (label === "Deliveries") {
          activeView = "deliveries";
        } else if (clients.includes(label)) {
          activeView = "all";
          activeClient = label;
        } else {
          return;
        }

        sidebarLinks.forEach((item) => {
          item.classList.remove("is-active");
        });

        link.classList.add("is-active");

        renderItems();
      });
    });

    // Search and status filter
    searchInput.addEventListener("input", renderItems);
    statusFilter.addEventListener("change", renderItems);

    // Light and dark theme
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("dark");

      themeToggle.textContent =
        document.body.classList.contains("dark")
          ? "Light mode"
          : "Dark mode";
    });

    renderItems();

  } catch (error) {
    console.error(error);

    document.getElementById("subtitle").textContent =
      "Unable to load work items.";

    const emptyState = document.getElementById("empty-state");

    emptyState.hidden = false;
    emptyState.textContent =
      "There was a problem loading the data. Please check the data files.";
  }
}

main();
