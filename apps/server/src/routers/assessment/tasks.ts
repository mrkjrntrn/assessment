import { createClient } from "@libsql/client";
import { Hono } from "hono";

const client = createClient({
  url: "file:./dev.db",
});

const router = new Hono();

// GET all tasks - NO BUG HERE
router.get("/tasks", async (c) => {
  const {
    priority,
    category,
    search,
    completed,
    page = "1",
    limit = "10",
    sortBy = "due_date",
    sortOrder = "desc",
  } = c.req.query();

  //  Pagination
  const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit as string, 10) || 10);
  const offset = (pageNum - 1) * limitNum;

  //  Sorting
  const allowedSortBy = ["title", "priority", "due_date"];
  const sortField = allowedSortBy.includes(sortBy as string) ? sortBy : "due_date";
  const order = sortOrder === "asc" ? "ASC" : "DESC";

  //  Filtering
  const params: any[] = [];
  const conditions: string[] = [];

  if (priority) {
    conditions.push("priority = ?");
    params.push(priority);
  }
  if (category) {
    conditions.push("category = ?");
    params.push(category);
  }
  if (typeof completed !== "undefined") {
    conditions.push("completed = ?");
    params.push(completed === "true" ? 1 : 0);
  }
  if (search) {
    conditions.push("(title LIKE ? OR description LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  //  Count total items
  let countQuery = "SELECT COUNT(*) as count FROM tasks";
  if (conditions.length > 0) {
    countQuery += " WHERE " + conditions.join(" AND ");
  }
  const countResult = await client.execute({
    sql: countQuery,
    args: params,
  });
  const totalItems = Number(countResult.rows[0]?.count || 0);

  //  Main query
  let query = "SELECT * FROM tasks";
  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += ` ORDER BY ${sortField} ${order}`;
  query += " LIMIT ? OFFSET ?";
  const mainParams = [...params, limitNum, offset];

  const tasks = await client.execute({
    sql: query,
    args: mainParams,
  });

  //  Pagination metadata
  const totalPages = Math.ceil(totalItems / limitNum);
  const pagination = {
    currentPage: pageNum,
    totalPages,
    totalItems,
    itemsPerPage: limitNum,
    hasNextPage: pageNum < totalPages,
    hasPreviousPage: pageNum > 1,
  };

  return c.json({
    data: tasks.rows,
    pagination,
  });
});

router.post("/tasks", async (c) => {
  const {
    title,
    description,
    priority = "medium",
    category = "general",
    due_date,
  } = await c.req.json();

  const result = await client.execute({
    sql: `INSERT INTO tasks (title, description, priority, category, due_date) 
              VALUES (?, ?, ?, ?, ?)`,
    args: [title, description, priority, category, due_date],
  });

  const task = await client.execute({
    sql: "SELECT * FROM tasks WHERE id = ?",
    args: [result.lastInsertRowid?.toString() || "0"],
  });
  return c.json(task.rows[0]);
});


router.delete("/tasks/:id", async (c) => {
  const id = c.req.param("id");
  await client.execute({
    sql: "DELETE FROM tasks WHERE id = ?",
    args: [id],
  });
  return c.json({ success: true });
});

export default router;
