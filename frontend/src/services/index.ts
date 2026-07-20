import api from "@/lib/api";
import type { Task, SearchResult, AnalyticsSummary, Reminder } from "@/types";

export const tasksService = {
  async list(status?: string): Promise<Task[]> {
    const { data } = await api.get<Task[]>("/tasks", { params: status ? { status } : {} });
    return data;
  },

  async update(id: string, payload: Partial<Pick<Task, "status" | "priority" | "deadline">>) {
    const { data } = await api.patch<Task>(`/tasks/${id}`, payload);
    return data;
  },

  async delete(id: string) {
    await api.delete(`/tasks/${id}`);
  },
};

export const searchService = {
  async query(question: string): Promise<SearchResult> {
    const { data } = await api.post<SearchResult>("/search/query", { question });
    return data;
  },
};

export const analyticsService = {
  async summary(): Promise<AnalyticsSummary> {
    const { data } = await api.get<AnalyticsSummary>("/analytics/overview");
    return data;
  },
};

export const remindersService = {
  async list(): Promise<Reminder[]> {
    const { data } = await api.get<Reminder[]>("/reminders");
    return data;
  },

  async snooze(id: string, hours = 24): Promise<Reminder> {
    const { data } = await api.post<Reminder>(`/reminders/${id}/snooze`, null, {
      params: { hours },
    });
    return data;
  },
};
