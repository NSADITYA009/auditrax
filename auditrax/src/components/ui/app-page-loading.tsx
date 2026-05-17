export function AppPageLoading() {
  return (
    <div className="w-full space-y-4">
      <div className="skeleton h-28 w-full rounded-[24px]" />
      <div className="skeleton h-24 w-full rounded-[22px]" />
      <div className="skeleton h-16 w-full rounded-[18px]" />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="skeleton h-56 w-full rounded-[22px]" />
        <div className="skeleton h-56 w-full rounded-[22px]" />
      </div>
      <div className="skeleton h-72 w-full rounded-[22px]" />
    </div>
  );
}

