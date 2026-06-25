import type { Firmware } from "../../pages/FirmwareLibraryPage";

interface FirmwareCardProps {
  firmware: Firmware;
  formatFileSize: (bytes: number) => string;
  formatDate: (dateString: string) => string;
  onClick: () => void;
  onDelete?: (id: string, version: string) => void;
}

export default function FirmwareCard({
  firmware,
  formatFileSize,
  formatDate,
  onClick,
  onDelete,
}: FirmwareCardProps) {
  // Truncate release notes to 2-3 lines
  const releaseNotes = firmware.release_notes ?? "";
  const truncatedNotes =
    releaseNotes.length > 100
      ? releaseNotes.substring(0, 100) + "..."
      : releaseNotes;

  return (
    <div
      onClick={onClick}
      className="card bg-base-100 shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer border border-base-300 hover:border-primary"
    >
      <div className="card-body p-4">
        {/* Header with Icon */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="card-title text-2xl font-bold text-primary">v{firmware.version}</h2>
            <p className="text-xs text-base-content/50 mt-1">
              {formatDate(firmware.uploaded_at)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(firmware.id, firmware.version);
                }}
                className="btn btn-ghost btn-circle btn-sm text-error hover:bg-error/10"
                title="Hapus Firmware"
              >
                🗑️
              </button>
            )}
            <div className="text-4xl opacity-20">🔧</div>
          </div>
        </div>

        {/* Divider */}
        <div className="divider my-2"></div>

        {/* File Info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-base-content/60">📦</span>
            <span className="font-mono font-semibold">{formatFileSize(firmware.file_size)}</span>
          </div>

          {/* Release Notes */}
          {truncatedNotes && (
            <div className="mt-3 p-2 bg-base-200 rounded-lg">
              <p className="text-xs text-base-content/70 line-clamp-2">{truncatedNotes}</p>
            </div>
          )}
        </div>

        {/* Action Hint */}
        <div className="card-actions justify-end mt-3">
          <div className="text-xs text-primary font-semibold">
            Klik untuk deploy →
          </div>
        </div>
      </div>
    </div>
  );
}
