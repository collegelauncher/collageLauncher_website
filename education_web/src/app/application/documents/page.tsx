"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApplication } from "@/context/ApplicationContext";
import { DocumentUpload } from "@/features/apply/components/DocumentUpload";
import { Button } from "@/components/ui/Button";
import { DocumentType, Document } from "@/types";
import { ArrowLeft, ArrowRight, CheckCircle, UploadCloud } from "lucide-react";

const REQUIRED_DOCUMENTS: { type: DocumentType; label: string; required: boolean }[] = [
  { type: "photo", label: "Passport Size Photo", required: true },
  { type: "aadhar", label: "Aadhar Card", required: true },
  { type: "10th_marksheet", label: "10th Marksheet", required: true },
  { type: "12th_marksheet", label: "12th Marksheet", required: true },
  { type: "domicile", label: "Domicile Certificate", required: false },
  { type: "category_cert", label: "Category Certificate", required: false },
];

function getDocumentsFromStorage(): Document[] {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem("application_documents");
  return saved ? JSON.parse(saved) : [];
}

export default function DocumentsPage() {
  const router = useRouter();
  const { draft, setDocuments } = useApplication();
  
  const [documents, setLocalDocuments] = useState<Document[]>(() => {
    if (draft.documents && draft.documents.length > 0) return draft.documents;
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem("application_documents");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [];
      }
    }
    return [];
  });

  const allUploaded = useMemo(() => {
    const required = REQUIRED_DOCUMENTS.filter(d => d.required);
    const uploaded = required.filter(r => documents.some(d => d.type === r.type));
    return uploaded.length === required.length;
  }, [documents]);

  const handleDocumentUpload = (doc: Document) => {
    const updated = documents.filter(d => d.type !== doc.type);
    updated.push(doc);
    setLocalDocuments(updated);
    setDocuments(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("application_documents", JSON.stringify(updated));
    }
  };

  const handleDocumentDelete = (type: DocumentType) => {
    const updated = documents.filter(d => d.type !== type);
    setLocalDocuments(updated);
    setDocuments(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("application_documents", JSON.stringify(updated));
    }
  };

  const handleBack = () => {
    router.push("/application/summary");
  };

  const handleProceed = () => {
    router.push("/application/payment");
  };

  const uploadedCount = documents.filter(doc => REQUIRED_DOCUMENTS.some(req => req.type === doc.type && req.required)).length;
  const requiredCount = REQUIRED_DOCUMENTS.filter(d => d.required).length;

  return (
    <div className="min-h-screen bg-secondary px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <button 
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="mb-8">
          <h1 className="mb-2 text-2xl font-bold text-foreground">Upload Documents</h1>
          <p className="text-muted-foreground">Upload required documents for your application</p>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${allUploaded ? "bg-green-100" : "bg-primary-100"}`}>
                {allUploaded ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <UploadCloud className="h-6 w-6 text-primary" />
                )}
              </div>
              <div>
                <p className="font-medium text-foreground">
                  {uploadedCount} of {requiredCount} Required Documents
                </p>
                <p className="text-sm text-muted-foreground">
                  {allUploaded ? "All required documents uploaded" : "Please upload all required documents"}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
            <div 
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${(uploadedCount / requiredCount) * 100}%` }}
            />
          </div>
        </div>

        <div className="space-y-4">
          {REQUIRED_DOCUMENTS.map((doc) => {
            const existing = documents.find(d => d.type === doc.type);
            return (
              <DocumentUpload
                key={doc.type}
                documentType={doc.type}
                label={doc.label}
                required={doc.required}
                existingDocument={existing}
                onUpload={handleDocumentUpload}
                onDelete={handleDocumentDelete}
              />
            );
          })}
        </div>

        <div className="mt-8 flex justify-between">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <Button onClick={handleProceed} disabled={!allUploaded}>
            Proceed to Payment <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
