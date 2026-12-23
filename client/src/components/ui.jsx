export function Field({ label, ...props }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        {...props}
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base focus:outline-2 focus:outline-signal disabled:bg-slate-100"
      />
    </label>
  );
}

export function Button({ children, ...props }) {
  return (
    <button
      {...props}
      className="rounded-md bg-signal px-4 py-2 font-semibold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function Alert({ children, tone = 'error' }) {
  if (!children) return null;
  const colors = tone === 'error' ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800';
  return <p role="alert" className={`rounded-md px-3 py-2 text-sm ${colors}`}>{children}</p>;
}