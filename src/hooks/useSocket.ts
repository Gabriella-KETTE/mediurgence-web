import { useEffect, useRef, useCallback } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/hooks/useToast';
import type { CarePlan } from '@/types';

// ─── Shared event contract (mirrors backend WS_EVENTS) ───────────────────────
export const WS_EVENTS = {
  CARE_PLAN_CREATED: 'care_plan:created',
  CARE_PLAN_UPDATED: 'care_plan:updated',
  CARE_PLAN_DELETED: 'care_plan:deleted',
  CARE_PLAN_LATE:    'care_plan:late',
  CONNECTED:         'connected',
  JOIN_ROOM:         'join_room',
} as const;

let socketInstance: Socket | null = null;

const getSocket = (token: string): Socket => {
  if (socketInstance?.connected) return socketInstance;

  socketInstance = io(import.meta.env.VITE_WS_URL ?? 'http://localhost:3000', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 10_000,
    autoConnect: false,
  });

  return socketInstance;
};

// ─── Main hook ────────────────────────────────────────────────────────────────
export const useSocket = () => {
  const { accessToken, user } = useAuthStore();
  const qc = useQueryClient();
  const socketRef = useRef<Socket | null>(null);

  // ── Update care plan in TanStack Query cache in place ────────────────────
  const updateCachePlan = useCallback((updated: CarePlan) => {
    // Update all care-plan query variants
    qc.setQueriesData<any>({ queryKey: ['care-plans'] }, (old: any) => {
      if (!old?.data) return old;
      return {
        ...old,
        data: old.data.map((p: CarePlan) => p.id === updated.id ? updated : p),
      };
    });
  }, [qc]);

  const addCachePlan = useCallback((plan: CarePlan) => {
    qc.setQueriesData<any>({ queryKey: ['care-plans'] }, (old: any) => {
      if (!old?.data) return old;
      return { ...old, data: [plan, ...old.data], total: (old.total ?? 0) + 1 };
    });
  }, [qc]);

  const removeCachePlan = useCallback((id: string) => {
    qc.setQueriesData<any>({ queryKey: ['care-plans'] }, (old: any) => {
      if (!old?.data) return old;
      return { ...old, data: old.data.filter((p: CarePlan) => p.id !== id), total: Math.max(0, (old.total ?? 1) - 1) };
    });
  }, [qc]);

  useEffect(() => {
    if (!accessToken || !user) return;

    const socket = getSocket(accessToken);
    socketRef.current = socket;

    // ── Connection lifecycle ───────────────────────────────────────────────
    socket.on('connect', () => {
      console.info('[WS] Connected:', socket.id);
    });

    socket.on(WS_EVENTS.CONNECTED, (data: any) => {
      console.info('[WS] Authenticated, rooms:', data.rooms);
    });

    socket.on('disconnect', (reason) => {
      console.warn('[WS] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[WS] Connection error:', err.message);
    });

    // ── Care plan events ───────────────────────────────────────────────────
    socket.on(WS_EVENTS.CARE_PLAN_CREATED, (plan: CarePlan) => {
      addCachePlan(plan);
      if (user.role !== 'PATIENT') {
        toast.info('Nouveau soin planifié', `${plan.careType} — Salle ${plan.roomNumber}`);
      }
    });

    socket.on(WS_EVENTS.CARE_PLAN_UPDATED, (plan: CarePlan) => {
      updateCachePlan(plan);

      const msgs: Record<string, string> = {
        VALIDATED: `Soin validé par l'infirmier`,
        CONFIRMED: `Soin confirmé par le patient`,
        CANCELLED: `Soin annulé`,
      };
      if (msgs[plan.status]) {
        toast.success(msgs[plan.status], plan.careType);
      }
    });

    socket.on(WS_EVENTS.CARE_PLAN_DELETED, ({ id }: { id: string }) => {
      removeCachePlan(id);
    });

    socket.on(WS_EVENTS.CARE_PLAN_LATE, (plan: CarePlan) => {
      updateCachePlan(plan);

      // Only show alert to concerned parties
      const isConcerned =
        user.role === 'ADMIN' ||
        user.role === 'MAJOR' ||
        (user.role === 'INFIRMIER' && plan.nurseId === user.id) ||
        (user.role === 'PATIENT'   && plan.patientId === user.id);

      if (isConcerned) {
        toast.warning(
          '⚠️ Soin en retard',
          `${plan.careType} — Salle ${plan.roomNumber}, Lit ${plan.bedNumber}`,
        );
      }
    });

    socket.connect();

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off(WS_EVENTS.CONNECTED);
      socket.off(WS_EVENTS.CARE_PLAN_CREATED);
      socket.off(WS_EVENTS.CARE_PLAN_UPDATED);
      socket.off(WS_EVENTS.CARE_PLAN_DELETED);
      socket.off(WS_EVENTS.CARE_PLAN_LATE);
      // Don't disconnect — keep singleton alive during session
    };
  }, [accessToken, user?.id, addCachePlan, updateCachePlan, removeCachePlan]);

  const joinRoom = useCallback((room: string) => {
    socketRef.current?.emit(WS_EVENTS.JOIN_ROOM, room);
  }, []);

  return { socket: socketRef.current, joinRoom };
};