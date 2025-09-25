import { fetchTasks, type Task } from "@/api/tasks";
import TaskForm from "@/components/assessment/TaskForm";
import TaskList from "@/components/assessment/TaskList";
import TaskStats from "@/components/assessment/TaskStats";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function HomeComponent() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  
  const [pagination, setPagination] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    loadTasks(currentPage);
  }, [currentPage]);

  const loadTasks = async (page = 1): Promise<void> => {
    setLoading(true);
    try {
      const { data, pagination } = await fetchTasks({
        page,
        limit: 5,
        search: searchTerm,
        sortBy: "due_date",
        sortOrder: "asc",
      });
      setTasks(data);
      setPagination(pagination);
    } catch (error) {
      console.error("Failed to load tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskAdded = (newTask: Task): void => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleTaskUpdated = (taskId: number, updates: Partial<Task>): void => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...updates } : task))
    );
  };

  const handleTaskDeleted = (taskId: number): void => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  if (loading) return <div>Loading tasks...</div>;

  return (
    <div className="app">
      <h1>Task Management Assessment</h1>

     
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            
          }}
        />
      </div>

      <div className="main-content">
        <div className="left-panel">
          <TaskForm onTaskAdded={handleTaskAdded} />
          <TaskStats tasks={tasks} />
        </div>

        <div className="right-panel">
          <TaskList
            tasks={tasks}
            searchTerm={searchTerm}
            onTaskUpdated={handleTaskUpdated}
            onTaskDeleted={handleTaskDeleted}
          />

         
          {pagination && (
            <div className="pagination justify-between items-center flex ">
              <button className="bg-blue-500 text-white px-4 py-2 rounded"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>

              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button className="bg-blue-500 text-white px-4 py-2 rounded ml-2"
                disabled={!pagination.hasNextPage}
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))
                }
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HomeComponent;
