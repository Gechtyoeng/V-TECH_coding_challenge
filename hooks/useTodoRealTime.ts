import { useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

interface UseTodoRealtimeProps {
    onChange: () => void;
}

export function useTodoRealtime({
    onChange,
}: UseTodoRealtimeProps) {
    useEffect(() => {
        const channel = supabaseBrowser
            .channel("todos-changes")
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "todos",
                },
                () => {
                    onChange();
                },
            )
            .subscribe();

        return () => {
            supabaseBrowser.removeChannel(channel);
        };
    }, [onChange]);
}