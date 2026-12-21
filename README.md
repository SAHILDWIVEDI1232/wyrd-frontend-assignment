
# Frontend Assignment – All Work

A redesigned All Work screen for a production studio's work tracker. The goal is to make important tasks easier to identify without changing the overall simplicity of the original workspace.

## The 3 Important Questions

1. **What needs my attention first?**  
   Identify overdue, blocked and urgent tasks quickly.

2. **What is waiting for the client?**  
   Find tasks currently in client review.

3. **What is due next?**  
   Check upcoming deadlines and see who is responsible for each task.

## Design Decisions

- Kept the original workspace layout, sidebar and table structure.
- Kept important task information such as title, client, brand, type, status, priority, owners and due date.
- Added search and status filtering to find work quickly.
- Made sidebar links filter tasks by category and client.
- Used visual indicators for task status, priority and overdue dates.
- Kept completed tasks visually quieter to make active work easier to scan.
- Added light and dark themes.
- Made the table horizontally scrollable on smaller screens.

## Project Structure

```text
wyrd-frontend-assignment/
├── index.html
├── styles.css
├── app.js
├── README.md
└── data/
    ├── work-items.json
    ├── people-and-clients.json
    └── people.json
```

## Running the Project

You can run the project locally using:

```bash
npx serve .
```

Open the local URL shown in the terminal.

## Testing the Different States

- **Normal:** Open the main local URL to view the original 50 work items.
- **Empty:** Search for a word that does not match any task.
- **Overloaded:** Add `?stress=5` to the URL to display 250 work items.

Example:

```text
http://localhost:3000/?stress=5
```

## AI Tools

AI tools were used to help with code implementation, debugging and reviewing the design decisions. The final code was tested and adjusted in VS Code.
