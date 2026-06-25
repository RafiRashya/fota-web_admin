type LoadingSpinnerProps = {
  label?: string;
};

export default function LoadingSpinner({ label = "Loading..." }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center gap-3 text-sm text-base-content/70">
      <span className="loading loading-spinner loading-sm" />
      <span>{label}</span>
    </div>
  );
}
