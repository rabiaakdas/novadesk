import { useRef, useSyncExternalStore } from 'react';
import { useMutation } from '@tanstack/react-query';
import { auth, SessionScopeError } from './api';
import { captureMutation, sessionMutationOptions, type SessionMutationOptions } from './sessionMutation';

export function useSessionMutation<T, V>(options: SessionMutationOptions<T, V>) {
  useSyncExternalStore(auth.subscribe, () => auth.scope().generation);
  const active = useRef<symbol | null>(null);
  const mutation = useMutation(sessionMutationOptions<T, V>());
  const current = mutation.variables?.context.current() ?? true;
  return {
    reset: mutation.reset,
    error: current && !(mutation.error instanceof SessionScopeError) ? mutation.error : null,
    isSuccess: current && mutation.isSuccess,
    isPending: current && mutation.isPending,
    mutate: (variables: V) => {
      const operation = captureMutation(options, variables);
      const cleanup = operation.options.cleanup;
      operation.options.cleanup = () => {
        if (active.current === operation.id) { active.current = null; cleanup?.(); }
      };
      active.current = operation.id;
      mutation.mutate(operation);
    },
  };
}
