import type { ReactNode } from "react";
import { render, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "../i18n";

/** Provider dell'app, con un QueryClient nuovo per test e senza retry. */
export function Wrapper({ children, path = "/" }: { children: ReactNode; path?: string }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export const renderWithProviders = (ui: ReactNode, path?: string) =>
  render(ui, { wrapper: ({ children }) => <Wrapper path={path}>{children}</Wrapper> });

export const renderHookWithProviders = <T,>(hook: () => T) => renderHook(hook, { wrapper: Wrapper });
