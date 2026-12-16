/**
 * Detect the internal Next.js redirect marker that server actions surface as
 * a rejected promise when they are awaited programmatically (rather than being
 * bound to a <form action>). Callers treat it as "handled navigation", not an
 * error — mirrors the guards already used by signin/signup/add-to-cart.
 */
export function isNextRedirect(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    typeof (error as { digest?: unknown }).digest === 'string' &&
    (error as { digest: string }).digest.startsWith('NEXT_REDIRECT')
  );
}
