export interface Category {
  id: number;
  name: string;
  createdAt: string;
}

export interface Todo {
  id: number;
  text: string;
  categoryId: number;
  categoryName: string;
  completed: boolean;
  createdAt: string;
}

export interface CreateTodoPayload {
  text: string;
  categoryId: number;
}

export interface CreateCategoryPayload {
  name: string;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
}
