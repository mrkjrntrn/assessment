const API_URL = "http://localhost:3000/api";

export type Priority = "low" | "medium" | "high";

export type Task = {
  id: number;
  title: string;
  description?: string | null;
  priority: Priority;
  completed: boolean;
  due_date?: string | null;
  created_at: string;
  completed_at?: string | null;
  category: string;
};

export type NewTask = {
  title: string;
  description?: string | null;
  priority?: Priority;
  category?: string;
  due_date?: string | null;
};

export type TaskFilters = {
  priority?: Priority;
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: "title" | "priority" | "due_date";
  sortOrder?: "asc" | "desc";
};

export type PaginatedTasksResponse = {
  data: Task[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export const fetchTasks = async (
  filters: TaskFilters = {}
): Promise<PaginatedTasksResponse> => {
  // Convert filters to string, skipping undefined/null
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  });
  const url = params.toString()
    ? `${API_URL}/tasks?${params}`
    : `${API_URL}/tasks`;

  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch tasks");
  return response.json() as Promise<PaginatedTasksResponse>;
};

export const createTask = async (task: NewTask): Promise<Task> => {
  const response = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });

  if (!response.ok) throw new Error("Failed to create task");
  return response.json() as Promise<Task>;
};

export const deleteTask = async (id: number): Promise<{ success: boolean }> => {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Failed to delete task");
  return response.json() as Promise<{ success: boolean }>;
};

export const toggleTask = async (id: number): Promise<Task> => {
  const response = await fetch(`${API_URL}/tasks/${id}/toggle`, {
    method: "PATCH",
  });

  if (!response.ok) throw new Error("Failed to toggle task");
  return response.json() as Promise<Task>;
};
