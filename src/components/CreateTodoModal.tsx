import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { createTodo, getErrorMessage } from '../api';
import type { Category, CreateTodoPayload, Todo } from '../types';
import { Modal } from './Modal';

interface CreateTodoModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  defaultCategoryId?: number;
  onCreated: (todo: Todo) => void;
}

export function CreateTodoModal({
  open,
  onClose,
  categories,
  defaultCategoryId,
  onCreated,
}: CreateTodoModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateTodoPayload>({
    defaultValues: {
      text: '',
      categoryId: defaultCategoryId ?? categories[0]?.id ?? 0,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        text: '',
        categoryId: defaultCategoryId ?? categories[0]?.id ?? 0,
      });
      setSubmitError(null);
    }
  }, [open, defaultCategoryId, categories, reset]);

  const onSubmit = async (data: CreateTodoPayload) => {
    setSubmitError(null);
    try {
      const todo = await createTodo({
        text: data.text.trim(),
        categoryId: Number(data.categoryId),
      });
      onCreated(todo);
      onClose();
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  const lockCategory = defaultCategoryId !== undefined;

  return (
    <Modal open={open} onClose={onClose} title="New task">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="todo-text" className="mb-1 block text-sm text-black">
            Task
          </label>
          <input
            id="todo-text"
            type="text"
            autoFocus
            className="input-field w-full"
            {...register('text', { required: 'Task text is required' })}
          />
          {errors.text && (
            <p className="mt-1 text-sm italic text-gray-800 underline">
              {errors.text.message}
            </p>
          )}
        </div>
        {lockCategory && defaultCategoryId !== undefined ? (
          <p className="text-sm text-gray-600">
            Category:{' '}
            <span className="text-black">
              {categories.find((c) => c.id === defaultCategoryId)?.name}
            </span>
          </p>
        ) : (
          categories.length > 0 && (
            <div>
              <label htmlFor="todo-category" className="mb-1 block text-sm text-black">
                Category
              </label>
              <select
                id="todo-category"
                className="input-field w-full"
                {...register('categoryId', {
                  required: 'Category is required',
                  valueAsNumber: true,
                })}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )
        )}
        {submitError && (
          <p className="text-sm italic text-gray-800 underline">{submitError}</p>
        )}
        <button
          type="submit"
          disabled={isSubmitting || categories.length === 0}
          className="btn-primary w-full"
        >
          Create
        </button>
      </form>
    </Modal>
  );
}
