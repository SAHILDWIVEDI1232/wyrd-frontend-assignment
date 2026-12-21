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
      const person = people.find((p) => p.initials === initials);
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
        <span class="status ${item.status}">
          ${STATUS_LABELS[item.status] || item.status}
        </span>
      </td>

      <td>
        <span class="priority ${item.priority}">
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
      fetch("./data/people.json"),
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Could not load project data.");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    const today = workData.today;
    const people = peopleData.people;
    let items = workData.items;

    // Used to check the overloaded state with 5x data.
    const params = new URLSearchParams(window.location.search);

    if (params.get("stress") === "5") {
      items = Array.from({ length: 5 }, (_, index) =>
        workData.items.map((item) => ({
          ...item,
          id: `${item.id}-${index + 1}`,
        }))
      ).flat();
    }

    const clients = peopleData.clients.map((client) => client.name);

    document.getElementById("subtitle").textContent =
      `${items.length} items across ${clients.length} clients`;

    document.getElementById("client-links").innerHTML = clients
      .map((client) =>
        `<a class="nav-link" href="#">${escapeHtml(client)}</a>`
      )
      .join("");

    const searchInput = document.getElementById("search");
    const statusFilter = document.getElementById("status-filter");
    const priorityFilter = document.getElementById("priority-filter");

    function renderItems() {
      const search = searchInput.value.trim().toLowerCase();
      const status = statusFilter.value;
      const priority = priorityFilter.value;

      const filteredItems = items.filter((item) => {
        const ownerNames = item.owners.map((initials) => {
          const person = people.find((p) => p.initials === initials);
          return person ? person.name : initials;
        }).join(" ");

        const searchableText = [
          item.id,
          item.title,
          item.client,
          item.brand,
          item.type,
          ownerNames,
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(search);
        const matchesStatus = status === "all" || item.status === status;
        const matchesPriority =
          priority === "all" || item.priority === priority;

        return matchesSearch && matchesStatus && matchesPriority;
      });

      document.getElementById("rows").innerHTML = filteredItems
        .map((item) => renderRow(item, today, people))
        .join("");

      document.getElementById("result-count").textContent =
        `Showing ${filteredItems.length} of ${items.length} items`;

      document.getElementById("empty-state").hidden =
        filteredItems.length !== 0;
    }

    searchInput.addEventListener("input", renderItems);
    statusFilter.addEventListener("change", renderItems);
    priorityFilter.addEventListener("change", renderItems);

    renderItems();
  } catch (error) {
    console.error(error);

    document.getElementById("subtitle").textContent =
      "Unable to load work items.";

    document.getElementById("empty-state").hidden = false;
    document.getElementById("empty-state").textContent =
      "There was a problem loading the data. Please check the data files.";
  }
}

main();
