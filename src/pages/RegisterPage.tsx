import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, register } from "../api";
import type { RegisterForm } from "../types";

export function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register: registerField,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterForm>();

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    try {
      await register(data.email, data.password);
      navigate("/login");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-medium text-black">
          Register
        </h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm text-black">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="input-field w-full"
              {...registerField("email", { required: true })}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm text-black">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className="input-field w-full"
              {...registerField("password", { required: true, minLength: 6 })}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full"
          >
            Register
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-black underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
