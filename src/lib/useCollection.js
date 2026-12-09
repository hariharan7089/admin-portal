import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from './api';

/** CRUD state for one admin collection (projects / skills / experiences). */
export function useCollection(entity, label = 'Item') {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.list(entity));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [entity]);

  useEffect(() => { load(); }, [load]);

  const save = useCallback(async (data, id) => {
    try {
      const saved = id
        ? await api.update(entity, id, data)
        : await api.create(entity, { sort_order: items.length, ...data });
      setItems((prev) => (id ? prev.map((x) => (x.id === id ? saved : x)) : [...prev, saved]));
      toast.success(id ? `${label} updated` : `${label} created`);
      return saved;
    } catch (e) {
      toast.error(e.message);
      throw e;
    }
  }, [entity, label, items.length]);

  const remove = useCallback(async (id) => {
    const snapshot = items;
    setItems((prev) => prev.filter((x) => x.id !== id));
    try {
      await api.remove(entity, id);
      toast.success(`${label} deleted`);
    } catch (e) {
      setItems(snapshot);
      toast.error(e.message);
    }
  }, [entity, label, items]);

  const patch = useCallback(async (id, data) => {
    const snapshot = items;
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...data } : x)));
    try {
      const saved = await api.update(entity, id, data);
      setItems((prev) => prev.map((x) => (x.id === id ? saved : x)));
    } catch (e) {
      setItems(snapshot);
      toast.error(e.message);
    }
  }, [entity, items]);

  const reorder = useCallback(async (ordered) => {
    const snapshot = items;
    setItems(ordered.map((x, i) => ({ ...x, sort_order: i })));
    try {
      await api.reorder(entity, ordered.map((x) => x.id));
    } catch (e) {
      setItems(snapshot);
      toast.error(e.message);
    }
  }, [entity, items]);

  return { items, loading, error, load, save, remove, patch, reorder };
}
