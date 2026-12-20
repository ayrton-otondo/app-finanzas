import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { applyRecurrences, toISO } from '@/utils/finance';

import { initialData } from './seed';
import type { Data } from './types';

const KEY = 'gastos:v1';

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

type Store = { data: Data; update: (change: (data: Data) => Data) => void; today: string; saveError: boolean };

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [today, setToday] = useState(() => toISO(new Date()));
  const [saveError, setSaveError] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => {
        const stored: Data = text ? { ...initialData(), ...JSON.parse(text) } : initialData();
        loaded.current = true;
        setData(applyRecurrences(stored, toISO(new Date()), newId));
      })
      // Never overwrite data that could not be read.
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      const now = toISO(new Date());
      setToday(now);
      setData((current) => current && applyRecurrences(current, now, newId));
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!data || !loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).then(
      () => setSaveError(false),
      () => setSaveError(true),
    );
  }, [data]);

  if (loadError) throw new Error('No se pudieron leer los datos guardados.');
  if (!data) return null;

  const update = (change: (data: Data) => Data) =>
    setData((current) => current && applyRecurrences(change(current), today, newId));

  return <Context value={{ data, update, today, saveError }}>{children}</Context>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}
