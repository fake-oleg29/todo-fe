import type { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
  onComplete: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

export function TodoItem({ todo, onComplete, onDelete }: TodoItemProps) {
  return (
    <li
      className={`flex items-start gap-2 border-b border-gray-200 px-3 py-2 ${
        todo.completed ? 'opacity-50' : ''
      }`}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onComplete(todo)}
        className="mt-0.5 h-4 w-4 shrink-0 border border-gray-300 accent-black"
        aria-label={`Mark "${todo.text}" as complete`}
      />
      <span
        className={`min-w-0 flex-1 text-sm text-black ${
          todo.completed ? 'line-through' : ''
        }`}
      >
        {todo.text}
      </span>
      <button
        type="button"
        onClick={() => onDelete(todo)}
        className="shrink-0 border-0 bg-transparent p-0 text-xs text-gray-800 underline"
        aria-label="Delete task"
      >
        ×
      </button>
    </li>
  );
}
