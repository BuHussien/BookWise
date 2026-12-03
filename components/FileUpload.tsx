"use client";

import { ImageKitAbortError, ImageKitInvalidRequestError, ImageKitServerError, ImageKitUploadNetworkError, upload } from "@imagekit/next";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { cn } from "@/lib/utils";


const MAX_SIZE = { image: 20 * 1024 * 1024, video: 50 * 1024 * 1024 } as const;
type MediaType = keyof typeof MAX_SIZE;
type Status = { type: "success" | "error"; message: string } | null;

interface UploadOptions {
  file: File;
  folder: string;
  signal: AbortSignal;
  onProgress: (percent: number) => void;
}

const authenticate = async () => {
  const response = await fetch("/api/auth/imageKit");
  if (!response.ok) 
    throw new Error(`Authentication failed with status ${response.status}`);
  
  const { signature, expire, token, publicKey } = await response.json();
  return { signature, expire, token, publicKey };
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof ImageKitAbortError)
    return "Upload cancelled";
  if (error instanceof ImageKitInvalidRequestError)
    return "Invalid file, please try another one";
  if (error instanceof ImageKitUploadNetworkError)
    return "Network error, please try again";
  if (error instanceof ImageKitServerError)
    return "Server error, please try again later";

  return "Upload failed, please try again";
};

const getSizeError = (file: File, type: MediaType): string | null => {
  const maxBytes = MAX_SIZE[type];
  if (file.size <= maxBytes) return null;
  return `Maximum ${type} size is ${maxBytes / 1024 / 1024}MB.`;
};

const uploadFile = async ({ file, folder, signal, onProgress }: UploadOptions): Promise<string> => {
  const auth = await authenticate();

  const result = await upload({ ...auth, file, fileName: file.name, folder, abortSignal: signal, onProgress: (event) => onProgress(Math.round((event.loaded / event.total) * 100)) });

  if (!result.url) 
    throw new Error("Upload succeeded but no URL was returned");

  return result.url;
};

interface IProps {
  id?: string;
  type: MediaType;
  accept: string;
  placeholder: string;
  folder: string;
  variant: "dark" | "light";
  value?: string;
  onFileChange: (url: string) => void;
}

const FileUpload = ({ id, type, accept, placeholder, folder, variant, value, onFileChange }: IProps) => {
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const startUpload = (): AbortController => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus(null);
    setIsUploading(true);
    setProgress(0);

    return controller;
  };

  const resetUploadState = () => {
    abortControllerRef.current = null;
    setIsUploading(false);
    setProgress(0);
  };

  const handleUploadSuccess = (file: File, url: string) => {
    setFileName(file.name);
    onFileChange(url);
    setStatus({ type: "success", message: `${type} uploaded successfully.` });
  };

  const handleUploadError = (error: unknown) => {
    console.error("Upload error:", error);
    setStatus({ type: "error", message: getErrorMessage(error) });
  };

  const processFile = async (file: File) => {
    const sizeError = getSizeError(file, type);
    if (sizeError) {
      setStatus({ type: "error", message: sizeError });
      return;
    }

    const controller = startUpload();

    try {
      const url = await uploadFile({
        file,
        folder,
        signal: controller.signal,
        onProgress: setProgress,
      });
      handleUploadSuccess(file, url);
    } catch (error) {
      handleUploadError(error);
    } finally {
      resetUploadState();
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void processFile(file);
  };

  return (
    <div className="flex flex-col gap-3">
      <input ref={fileInputRef} type="file" accept={accept} className="hidden" onChange={handleChange}/>

      <button id={id} type="button" disabled={isUploading} onClick={() => fileInputRef.current?.click()} className={cn("upload-btn", variant === "dark" ? "bg-dark-300" : "bg-light-600 border-gray-100 border")}>
        <p className={cn( "text-base", variant === "dark" ? "text-light-100" : "text-slate-500")}>
          {fileName ?? placeholder}
        </p>
      </button>

      {isUploading && (
        <div className="w-full rounded-full bg-green-200">
          <div className="progress" style={{ width: `${progress}%` }}>
            {progress}%
          </div>
        </div>
      )}

      {status && (<p className={cn( "text-sm", status.type === "success" ? "text-green-500" : "text-red-500")}>{status.message}</p>)}
      {value && !isUploading && !status && ( <p className="text-sm text-light-100">File uploaded</p>)}
    </div>
  );
};

export default FileUpload;