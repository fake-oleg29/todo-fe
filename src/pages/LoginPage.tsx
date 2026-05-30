import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, login } from "../api";
import type { LoginForm } from "../types";

export function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setError(null);
    try {
      await login(data.email, data.password);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-medium text-black">
          Log in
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
              {...register("email", { required: true })}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm text-black">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className="input-field w-full"
              {...register("password", { required: true })}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full"
          >
            Log in
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          No account?{" "}
          <Link to="/register" className="text-black underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
