import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
export type Student = {
  _id: string;
  name: string;
  age: number;
  card?: { number: string; expires: string };
};
export type StudentForm = Omit<Student, "_id">;
// Small helper: throw an Error when the response is not OK
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message ?? "Something went wrong");
  return data;
}
export const studentKeys = {
  all: ["students"] as const,
  list: () => [...studentKeys.all, "list"] as const,
  detail: (id: string) => [...studentKeys.all, "detail", id] as const,
};
/** All students (list page). */
export function useAllStudents() {
  return useQuery({
    queryKey: studentKeys.list(),
    queryFn: () => request<Student[]>("/api/students"),
    staleTime: 60 * 1000,
  });
}
/** One student. Disabled until id exists. */
export function useGetStudent(id: string) {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn: () => request<Student>(`/api/students/${id}`),
    enabled: !!id,
  });
}
export function useCreateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: StudentForm) =>
      request("/api/students", { method: "POST", body: JSON.stringify(input) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: studentKeys.all }),
  });
}
export function useUpdateStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<StudentForm> }) =>
      request(`/api/students/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: studentKeys.all }),
  });
}
export function useDeleteStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      request(`/api/students/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: studentKeys.all }),
  });
}
