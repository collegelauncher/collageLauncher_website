import { useQueryClient } from "@tanstack/react-query";

export function useInvalidateQueries() {
  const queryClient = useQueryClient();

  const invalidate = (queryKeys) => {
    const keys = Array.isArray(queryKeys) ? queryKeys : [queryKeys];

    keys.forEach((key) => {
      queryClient.invalidateQueries({ queryKey: Array.isArray(key) ? key : [key] });
    });
  };

  return invalidate;
}
