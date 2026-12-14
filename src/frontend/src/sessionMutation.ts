import { api, auth, requireSessionScope, SessionScopeError, type SessionScope } from './api.ts';

export type MutationScope = {
  scope: SessionScope;
  check: () => void;
  current: () => boolean;
  effect: (action: () => void) => void;
  request: typeof api;
};
export type SessionMutationOptions<T, V> = {
  mutationFn: (variables: V, context: MutationScope) => Promise<T>;
  onSuccess?: (data: T, variables: V, context: MutationScope) => void | Promise<void>;
  onError?: (error: Error, variables: V, context: MutationScope) => void | Promise<void>;
  onSettled?: (context: MutationScope) => void | Promise<void>;
  cleanup?: () => void;
};
export function captureMutation<T, V>(options: SessionMutationOptions<T, V>, variables: V) {
  const scope = auth.scope();
  const context: MutationScope = {
    scope,
    check: () => requireSessionScope(scope),
    current: () => auth.isCurrent(scope),
    effect: action => { if (auth.isCurrent(scope)) action(); },
    request: (path, method, body, retry, guard) => api(path, method, body, retry, () => { requireSessionScope(scope); guard?.(); }),
  };
  return { id: Symbol('mutation'), options: { ...options }, variables: structuredClone(variables), context };
}
export type ScopedOperation<T, V> = ReturnType<typeof captureMutation<T, V>>;
export function sessionMutationOptions<T, V>() {
  return {
    retry: false as const,
    mutationFn: async (operation: ScopedOperation<T, V>) => {
      operation.context.check();
      const data = await operation.options.mutationFn(operation.variables, operation.context);
      operation.context.check();
      return data;
    },
    onSuccess: async (data: T, operation: ScopedOperation<T, V>) => {
      if (operation.context.current()) await operation.options.onSuccess?.(data, operation.variables, operation.context);
    },
    onError: async (error: Error, operation: ScopedOperation<T, V>) => {
      if (!(error instanceof SessionScopeError) && operation.context.current()) await operation.options.onError?.(error, operation.variables, operation.context);
    },
    onSettled: async (_data: T | undefined, error: Error | null, operation: ScopedOperation<T, V>) => {
      try {
        if (!(error instanceof SessionScopeError) && operation.context.current()) await operation.options.onSettled?.(operation.context);
      } finally { operation.options.cleanup?.(); }
    },
  };
}
