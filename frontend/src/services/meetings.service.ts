import api from "@/lib/api";
import type { Meeting } from "@/types";

export const meetingsService = {
  async upload(title: string, file: File): Promise<Meeting> {
    const form = new FormData();
    form.append("title", title);
    form.append("file", file);
    const { data } = await api.post<Meeting>("/meetings/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async list(): Promise<Meeting[]> {
    const { data } = await api.get<Meeting[]>("/meetings");
    return data;
  },

  async get(id: string): Promise<Meeting> {
    const { data } = await api.get<Meeting>(`/meetings/${id}`);
    return data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/meetings/${id}`);
  },

  async transcribe(id: string) {
    const { data } = await api.post(`/transcription/${id}/process`);
    return data;
  },

  async summarize(id: string) {
    const { data } = await api.post(`/summarization/${id}/generate`);
    return data;
  },

  async extractTasks(id: string) {
    const { data } = await api.post(`/tasks/extract/${id}`);
    return data;
  },

  async indexForSearch(id: string) {
    const { data } = await api.post(`/search/index/${id}`);
    return data;
  },
};
