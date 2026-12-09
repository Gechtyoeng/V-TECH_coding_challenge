import { TodoApp } from "@/components/TodoApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold">Todo List</h1>
      <TodoApp />
    </main>
  );
}
