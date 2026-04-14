import { useQuery } from "@tanstack/react-query";

export function usePageContent<T = any>(slug: string) {
  return useQuery<T>({
    queryKey: ["page-content", slug],
    queryFn: async () => {
      const res = await fetch(`/api/pages/${slug}`);
      if (!res.ok) throw new Error("Failed to fetch page content");
      const data = await res.json();
      return data.content as T;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}
