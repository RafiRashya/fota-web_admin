import { FormEvent, useState } from "react";
import { api } from "../../lib/api";
import type { ApiResponse } from "../../types/api";

interface UploadFirmwareFormProps {
  onUploadSuccess?: () => void;
  onShowToast?: (message: string, type: "success" | "error" | "info") => void;
}

export default function UploadFirmwareForm({
  onUploadSuccess,
  onShowToast,
}: UploadFirmwareFormProps) {
  const [uploading, setUploading] = useState(false);

  // Form state
  const [version, setVersion] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [releaseNotes, setReleaseNotes] = useState("");

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!version.trim()) {
      newErrors.version = "Versi firmware wajib diisi";
    }

    if (!file) {
      newErrors.file = "File firmware wajib dipilih";
    } else if (!file.name.endsWith(".bin")) {
      newErrors.file = "File harus berekstensi .bin";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setFile(selectedFile || null);
    if (errors.file) {
      setErrors({ ...errors, file: "" });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      onShowToast?.("Periksa kembali form - ada field yang masih kosong", "error");
      return;
    }

    if (!file) return;

    const formData = new FormData();
    formData.append("firmware", file);
    formData.append("version", version.trim());
    if (releaseNotes.trim()) {
      formData.append("release_notes", releaseNotes.trim());
    }

    setUploading(true);
    try {
      const response = await api.post<ApiResponse<void>>(
        "/api/v1/firmware/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        onShowToast?.(
          response.data.message || "Upload firmware berhasil!",
          "success"
        );

        // Reset form
        setVersion("");
        setFile(null);
        setReleaseNotes("");
        setErrors({});

        // Reset file input
        const fileInput = document.getElementById(
          "firmware-file"
        ) as HTMLInputElement;
        if (fileInput) {
          fileInput.value = "";
        }

        onUploadSuccess?.();
      } else {
        onShowToast?.(
          response.data.message || "Upload firmware gagal",
          "error"
        );
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Upload firmware gagal. Periksa kembali input Anda.";
      onShowToast?.(msg, "error");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body">
        <h3 className="card-title text-xl">📤 Upload Firmware FOTA</h3>
        <p className="text-sm text-base-content/60 mb-4">
          Unggah file firmware (.bin) baru untuk disimpan ke sistem. Catatan rilis bersifat opsional.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Version Input */}
          <label className="form-control w-full">
            <span className="label-text mb-1 font-medium">Versi Firmware</span>
            <input
              type="text"
              className={`input input-bordered w-full ${
                errors.version ? "input-error" : ""
              }`}
              placeholder="Contoh: 1.0.2"
              value={version}
              onChange={(e) => {
                setVersion(e.target.value);
                if (errors.version) {
                  setErrors({ ...errors, version: "" });
                }
              }}
              disabled={uploading}
            />
            {errors.version && (
              <span className="label-text-alt mt-1 text-error text-sm">
                {errors.version}
              </span>
            )}
          </label>

          {/* File Input */}
          <label className="form-control w-full">
            <span className="label-text mb-1 font-medium">File Firmware</span>
            <input
              id="firmware-file"
              type="file"
              accept=".bin"
              className={`file-input file-input-bordered w-full ${
                errors.file ? "file-input-error" : ""
              }`}
              onChange={handleFileChange}
              disabled={uploading}
            />
            {file && (
              <span className="label-text-alt mt-1 text-success text-sm">
                ✓ {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            )}
            {errors.file && (
              <span className="label-text-alt mt-1 text-error text-sm">
                {errors.file}
              </span>
            )}
          </label>

          {/* Release Notes (Optional) */}
          <label className="form-control w-full">
            <span className="label-text mb-1 font-medium">
              Catatan Rilis{" "}
              <span className="text-xs text-base-content/50">(Opsional)</span>
            </span>
            <textarea
              className="textarea textarea-bordered w-full"
              placeholder="Tuliskan fitur baru, perbaikan bug, atau catatan lainnya..."
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              disabled={uploading}
              rows={4}
            />
            <span className="label-text-alt mt-1 text-xs text-base-content/50">
              Kolom ini tidak wajib diisi
            </span>
          </label>

          {/* Submit Button */}
          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Uploading... (tunggu jangan ditutup browser)
                </>
              ) : (
                "🚀 Unggah Firmware"
              )}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setVersion("");
                setFile(null);
                setReleaseNotes("");
                setErrors({});
                const fileInput = document.getElementById(
                  "firmware-file"
                ) as HTMLInputElement;
                if (fileInput) {
                  fileInput.value = "";
                }
              }}
              disabled={uploading}
            >
              Reset
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="alert alert-info mt-6">
          <span>
            ℹ️ Firmware yang diunggah akan disimpan di sistem dan pustaka cloud. Anda dapat memicu pembaruan ke perangkat keras (OTA) kapan saja melalui halaman **Firmware Library**.
          </span>
        </div>
      </div>
    </div>
  );
}
