export default function ForbiddenPage() {
  return (
    <div className="flex h-screen items-center justify-center bg-base-200">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-error">403</h1>
        <p className="mt-4 text-2xl font-semibold">Access Forbidden</p>
        <p className="mt-2 text-base-content/60">
          Anda tidak memiliki izin untuk mengakses halaman ini.
        </p>
        <div className="mt-8">
          <a href="/dashboard/overview" className="btn btn-primary">
            Kembali ke Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
