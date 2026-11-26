"use client";

import { useState, useRef } from "react";
import { Document, DocumentType } from "@/types";
import { useApplication } from "@/context/ApplicationContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { Upload, FileText, Image, Check, X, Trash2, Eye, UploadCloud } from "lucide-react";

interface DocumentUploadProps {
  documentType: DocumentType;
  label: string;
  required?: boolean;
  existingDocument?: Document;
  onUpload: (doc: Document) => void;
  onDelete?: (type: DocumentType) => void;
}

export function DocumentUpload({ 
  documentType, 
  label, 
  required, 
  existingDocument,
  onUpload,
  onDelete
}: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast("File size must be less than 5MB", "error");
      return;
    }

    setUploading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const doc: Document = {
      id: `doc_${Date.now()}`,
      userId: "current",
      type: documentType,
      name: file.name,
      url: URL.createObjectURL(file),
      status: "pending",
      uploadedAt: new Date().toISOString(),
      file: file,
    };

    setUploading(false);
    onUpload(doc);
    showToast(`${label} uploaded successfully`, "success");
  };

  const handleDelete = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    setPreview(null);
    if (onDelete) {
      onDelete(documentType);
    }
  };

  const document = existingDocument;

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="mb-3 flex items-center justify-between">
        <label className="font-medium text-foreground">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {document && (
          <Badge className={document.status === "verified" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
            {document.status === "verified" ? "Verified" : "Pending"}
          </Badge>
        )}
      </div>

      {document ? (
        <div className="flex items-center gap-3 rounded-lg bg-secondary p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            {document.type.includes("photo") ? (
              <Image className="h-5 w-5 text-primary" />
            ) : (
              <FileText className="h-5 w-5 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{document.name}</p>
            <p className="text-xs text-muted-foreground">
              Uploaded {new Date(document.uploadedAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPreview(document.url)}
              className="rounded-lg p-2 hover:bg-border"
            >
              <Eye className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              onClick={handleDelete}
              className="rounded-lg p-2 hover:bg-border"
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border py-6 transition-colors hover:border-primary hover:bg-secondary"
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </div>
          ) : (
            <>
              <UploadCloud className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Click to upload</p>
              <p className="text-xs text-muted-foreground">PDF, JPG, PNG up to 5MB</p>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleFileChange}
        className="hidden"
      />

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setPreview(null)}>
          <div className="relative max-w-3xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <img src={preview} alt="Preview" className="max-h-[90vh] rounded-lg" />
            <button
              onClick={() => setPreview(null)}
              className="absolute right-2 top-2 rounded-full bg-background p-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
