import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories, getErrorMessage } from "../api";
import { CategoryColumn } from "../components/CategoryColumn";
import { CreateCategoryModal } from "../components/CreateCategoryModal";
import { CreateTodoModal } from "../components/CreateTodoModal";
import { useTodos } from "../hooks/useTodos";
import type { Category } from "../types";

export function TodosPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [todoModalOpen, setTodoModalOpen] = useState(false);
  const [todoModalCategoryId, setTodoModalCategoryId] = useState<
    number | undefined
  >();

  const { todos, loading, error, addTodo, completeTodo, removeTodo } =
    useTodos();

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      setCategoriesError(getErrorMessage(err));
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const todosByCategory = useMemo(() => {
    const map = new Map<number, typeof todos>();
    for (const cat of categories) {
      map.set(cat.id, []);
    }
    for (const todo of todos) {
      const list = map.get(todo.categoryId);
      if (list) list.push(todo);
    }
    return map;
  }, [categories, todos]);

  const openTodoModal = (categoryId?: number) => {
    setTodoModalCategoryId(categoryId);
    setTodoModalOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const pageLoading = categoriesLoading || loading;

  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <header className="shrink-0 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-medium">Tasks</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="btn-secondary text-sm"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden px-4 py-4">
        {pageLoading ? (
          <p className="py-12 text-center text-gray-600">Loading...</p>
        ) : categoriesError ? (
          <p className="py-12 text-center text-gray-800">{categoriesError}</p>
        ) : error ? (
          <p className="py-12 text-center text-gray-800">{error}</p>
        ) : (
          <div className="flex h-full gap-3 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <CategoryColumn
                key={cat.id}
                category={cat}
                todos={todosByCategory.get(cat.id) ?? []}
                allCategories={categories}
                onComplete={completeTodo}
                onDelete={removeTodo}
                onAddTask={() => openTodoModal(cat.id)}
                onCategoryChange={setCategories}
                onCategoryRemoved={(id) => {
                  setCategories((prev) => prev.filter((c) => c.id !== id));
                }}
              />
            ))}

            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="flex h-auto w-16 shrink-0 flex-col items-center justify-center border border-dashed border-gray-300 bg-white text-2xl text-black transition-opacity duration-150 hover:opacity-70"
              aria-label="Add category"
            >
              +
            </button>
          </div>
        )}

        {categories.length === 0 && !pageLoading && !categoriesError && (
          <p className="mt-4 text-center text-sm text-gray-600">
            Press + to create your first category.
          </p>
        )}
      </main>

      <CreateCategoryModal
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onCreated={(created) => {
          setCategories((prev) =>
            [...prev, created].sort((a, b) => a.name.localeCompare(b.name)),
          );
        }}
      />

      <CreateTodoModal
        open={todoModalOpen}
        onClose={() => {
          setTodoModalOpen(false);
          setTodoModalCategoryId(undefined);
        }}
        categories={categories}
        defaultCategoryId={todoModalCategoryId}
        onCreated={addTodo}
      />
    </div>
  );
}
