import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { createCategory, getErrorMessage } from '../api';
import type { Category, CreateCategoryPayload } from '../types';
import { Modal } from './Modal';

interface CreateCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (category: Category) => void;
}

export function CreateCategoryModal({
  open,
  onClose,
  onCreated,
}: CreateCategoryModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCategoryPayload>({
    defaultValues: { name: '' },
  });

  useEffect(() => {
    if (open) {
      reset({ name: '' });
      setSubmitError(null);
    }
  }, [open, reset]);

  const onSubmit = async (data: CreateCategoryPayload) => {
    setSubmitError(null);
    try {
      const created = await createCategory({ name: data.name.trim() });
      onCreated(created);
      onClose();
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New category">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="category-name" className="mb-1 block text-sm text-black">
            Name
          </label>
          <input
            id="category-name"
            type="text"
            autoFocus
            className="input-field w-full"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && (
            <p className="mt-1 text-sm italic text-gray-800 underline">
              {errors.name.message}
            </p>
          )}
        </div>
        {submitError && (
          <p className="text-sm italic text-gray-800 underline">{submitError}</p>
        )}
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          Create
        </button>
      </form>
    </Modal>
  );
}
