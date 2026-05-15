export function RouteLoading() {
  return (
    <div className="grid min-h-[38vh] place-items-start px-6 py-12 md:px-8">
      <div className="w-full space-y-3">
        <div className="skeleton h-10 w-52 rounded-xl" />
        <div className="skeleton h-5 w-80 rounded-xl" />
        <div className="skeleton h-36 w-full rounded-[20px]" />
      </div>
    </div>
  );
}
