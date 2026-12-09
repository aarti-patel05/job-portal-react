const JobCardSkeleton = () => {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-100" />
          <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="mt-4 flex gap-2">
          <div className="h-6 w-16 animate-pulse rounded-md bg-slate-100" />
          <div className="h-6 w-20 animate-pulse rounded-md bg-slate-100" />
        </div>
      </div>
      <div className="mt-6 h-10 w-full animate-pulse rounded-xl bg-slate-200" />
    </div>
  )
}

export default JobCardSkeleton
