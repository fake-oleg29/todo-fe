import { useState } from 'react';
import { deleteCategory, getErrorMessage, updateCategory } from '../api';
import type { Category, Todo } from '../types';
import { TodoItem } from './TodoItem';

interface CategoryColumnProps {
  category: Category;
  todos: Todo[];
  onComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onAddTask: () => void;
  onCategoryChange: (categories: Category[]) => void;
  onCategoryRemoved: (id: number) => void;
  allCategories: Category[];
}

export function CategoryColumn({
  category,
  todos,
  onComplete,
  onDelete,
  onAddTask,
  onCategoryChange,
  onCategoryRemoved,
  allCategories,
}: CategoryColumnProps) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(category.name);
  const [error, setError] = useState<string | null>(null);

  const saveEdit = async () => {
    const name = editName.trim();
    if (!name) return;

    setError(null);
    try {
      const updated = await updateCategory(category.id, name);
      onCategoryChange(
        allCategories
          .map((c) => (c.id === category.id ? updated : c))
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    setError(null);
    try {
      await deleteCategory(category.id);
      onCategoryRemoved(category.id);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section className="flex w-64 shrink-0 flex-col border border-gray-200 bg-white">
      <header className="border-b border-gray-200 p-3">
        {editing ? (
          <div className="space-y-2">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="input-field w-full text-sm"
              autoFocus
            />
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => void saveEdit()}
                className="btn-primary flex-1 px-2 py-1 text-xs"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setEditName(category.name);
                  setError(null);
                }}
                className="btn-secondary flex-1 px-2 py-1 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <h2 className="flex-1 truncate text-sm font-medium text-black">
              {category.name}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditName(category.name);
                setEditing(true);
              }}
              className="btn-secondary px-1.5 py-0.5 text-xs"
              aria-label={`Edit ${category.name}`}
            >
              ✎
            </button>
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="btn-secondary px-1.5 py-0.5 text-xs"
              aria-label={`Delete ${category.name}`}
            >
              ×
            </button>
          </div>
        )}
        {error && (
          <p className="mt-2 text-xs italic text-gray-800 underline">{error}</p>
        )}
      </header>

      <ul className="min-h-[120px] flex-1 list-none overflow-y-auto p-0">
        {todos.length === 0 ? (
          <li className="px-3 py-6 text-center text-xs text-gray-500">No tasks</li>
        ) : (
          todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onComplete={onComplete}
              onDelete={onDelete}
            />
          ))
        )}
      </ul>

      <footer className="border-t border-gray-200 p-2">
        <button
          type="button"
          onClick={onAddTask}
          className="btn-secondary flex h-9 w-full items-center justify-center text-lg leading-none"
          aria-label={`Add task to ${category.name}`}
        >
          +
        </button>
      </footer>
    </section>
  );
}
