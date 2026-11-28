import { useEffect, useRef } from 'react';
import { LogicalButton } from '../types';

/**
 * Invokes `handler` exactly once per new button sequence ID.
 * Prevents stale replays when local component state changes and
 * ignores the previous activity's button press on mount.
 */
export function useButtonEvent(
  lastButtonEvent: { btn: LogicalButton; seq: number } | null,
  handler: (btn: LogicalButton) => void
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  const lastSeqRef = useRef<number>(lastButtonEvent?.seq ?? 0);

  useEffect(() => {
    if (!lastButtonEvent) return;
    if (lastButtonEvent.seq === lastSeqRef.current) return;
    lastSeqRef.current = lastButtonEvent.seq;
    handlerRef.current(lastButtonEvent.btn);
  }, [lastButtonEvent]);
}
