
import { supabase } from "@/lib/supabase/server";
import type { Todo } from "./types";
import type { TodoStore } from "./store";

// Represents the structure of a row in the Supabase todos table.
type TodoRow = {
    id: string;
    todo: string;
    is_completed: boolean;
    created_at: string;
};

function mapTodo(row: TodoRow): Todo {
    return {
        id: row.id,
        todo: row.todo,
        isCompleted: row.is_completed,
        createdAt: row.created_at,
    };
}

export const supabaseTodoStore: TodoStore = {
    async list() {
        const { data, error } = await supabase
            .from("todos")
            .select("*")
            .order("created_at", { ascending: true });

        if (error) throw error;

        return data.map(mapTodo);
    },

    async create(todo) {
        const { data, error } = await supabase
            .from("todos")
            .insert({
                id: todo.id,
                todo: todo.todo,
                is_completed: todo.isCompleted,
                created_at: todo.createdAt,
            })
            .select()
            .single();

        if (error) throw error;

        return mapTodo(data);
    },

    async update(id, changes) {
        const { data, error } = await supabase
            .from("todos")
            .update({
                ...(changes.todo !== undefined && {
                    todo: changes.todo,
                }),
                ...(changes.isCompleted !== undefined && {
                    is_completed: changes.isCompleted,
                }),
            })
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) throw error;

        return data ? mapTodo(data) : null;
    },

    async remove(id) {
        const { data, error } = await supabase
            .from("todos")
            .delete()
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) throw error;

        return data ? mapTodo(data) : null;
    },
};