import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  deleteTodo as deleteTodoApi,
  getErrorMessage,
  getTodos,
  updateTodo as updateTodoApi,
} from '../api';
import type { Todo } from '../types';

const UNDO_MS = 5000;

function UndoButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-2 cursor-pointer border-0 bg-transparent p-0 text-sm text-white underline"
    >
      {label}
    </button>
  );
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [hiddenIds, setHiddenIds] = useState<Set<number>>(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearTimer = (key: string) => {
    const timer = timersRef.current.get(key);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(key);
    }
  };

  const loadTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTodos();
      setTodos(data);
      setHiddenIds(new Set());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, [loadTodos]);

  const addTodo = (todo: Todo) => {
    setTodos((prev) => [todo, ...prev]);
  };

  const visibleTodos = todos.filter((t) => !hiddenIds.has(t.id));

  const undoComplete = async (id: number, toastId?: string) => {
    clearTimer(`complete-${id}`);
    if (toastId) toast.dismiss(toastId);

    try {
      const updated = await updateTodoApi(id, false);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setHiddenIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      toast(getErrorMessage(err));
      void loadTodos();
    }
  };

  const undoDelete = (todo: Todo, toastId?: string) => {
    clearTimer(`delete-${todo.id}`);
    if (toastId) toast.dismiss(toastId);

    setTodos((prev) => {
      if (prev.some((t) => t.id === todo.id)) return prev;
      return [todo, ...prev];
    });
  };

  const completeTodo = async (todo: Todo) => {
    if (todo.completed) return;

    try {
      const updated = await updateTodoApi(todo.id, true);
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? updated : t)));

      const timerKey = `complete-${todo.id}`;
      clearTimer(timerKey);

      const toastId = toast(
        (t) => (
          <span>
            Task completed
            <UndoButton
              label="Undo"
              onClick={() => {
                void undoComplete(todo.id, t.id);
              }}
            />
          </span>
        ),
        { duration: UNDO_MS },
      );

      const timer = setTimeout(() => {
        setHiddenIds((prev) => new Set(prev).add(todo.id));
        toast.dismiss(toastId);
        timersRef.current.delete(timerKey);
      }, UNDO_MS);

      timersRef.current.set(timerKey, timer);
    } catch (err) {
      toast(getErrorMessage(err));
    }
  };

  const removeTodo = (todo: Todo) => {
    setTodos((prev) => prev.filter((t) => t.id !== todo.id));

    const timerKey = `delete-${todo.id}`;
    clearTimer(timerKey);

    const toastId = toast(
      (t) => (
        <span>
          Task deleted
          <UndoButton
            label="Undo"
            onClick={() => {
              undoDelete(todo, t.id);
            }}
          />
        </span>
      ),
      { duration: UNDO_MS },
    );

    const timer = setTimeout(() => {
      void (async () => {
        try {
          await deleteTodoApi(todo.id);
        } catch (err) {
          toast(getErrorMessage(err));
          setTodos((prev) => {
            if (prev.some((item) => item.id === todo.id)) return prev;
            return [todo, ...prev];
          });
        }
        toast.dismiss(toastId);
        timersRef.current.delete(timerKey);
      })();
    }, UNDO_MS);

    timersRef.current.set(timerKey, timer);
  };

  return {
    todos: visibleTodos,
    loading,
    error,
    loadTodos,
    addTodo,
    completeTodo,
    removeTodo,
  };
}
