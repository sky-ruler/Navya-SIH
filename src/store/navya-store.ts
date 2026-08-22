"use client";
import { create } from "zustand";
import type { BatchWithData, Device } from "@/lib/types";

interface NavyaStore {
  batches: BatchWithData[];
  devices: Device[];
  activeBatchId: string | null;
  loading: boolean;
  fetchBatches: () => Promise<void>;
  fetchDevices: () => Promise<void>;
  setActiveBatch: (id: string) => void;
  getBatch: (id: string) => BatchWithData | undefined;
}

export const useNavyaStore = create<NavyaStore>((set, get) => ({
  batches: [],
  devices: [],
  activeBatchId: null,
  loading: false,

  fetchBatches: async () => {
    set({ loading: true });
    try {
      const res = await fetch("/api/batches");
      const data = await res.json();
      set({ batches: data.batches ?? [] });
    } catch (err) {
      console.error("Failed to fetch batches:", err);
    } finally {
      set({ loading: false });
    }
  },

  fetchDevices: async () => {
    try {
      const res = await fetch("/api/devices");
      const data = await res.json();
      set({ devices: data.devices ?? [] });
    } catch (err) {
      console.error("Failed to fetch devices:", err);
    }
  },

  setActiveBatch: (id) => set({ activeBatchId: id }),
  getBatch: (id) => get().batches.find((b) => b.id === id || b.batchId === id),
}));
