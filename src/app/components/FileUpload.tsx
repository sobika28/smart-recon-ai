import React, { useRef, useState } from 'react';
import { Upload, File, X, CheckCircle } from 'lucide-react';

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    isProcessing: boolean;
}

export function FileUpload({ onFileSelect, isProcessing }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFileSelection(e.target.files[0]);
        }
    };

    const handleFileSelection = (file: File) => {
        setSelectedFile(file);
        onFileSelect(file);
    };

    const removeFile = () => {
        setSelectedFile(null);
        if (inputRef.current) inputRef.current.value = '';
    };

    return (
        <div className="mb-6">
            <div
                className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'
                    } ${selectedFile ? 'border-emerald-500 bg-emerald-50' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.csv"
                    onChange={handleChange}
                    disabled={isProcessing}
                />

                {!selectedFile ? (
                    <div className="flex flex-col items-center justify-center text-center">
                        <div className="bg-blue-100 p-4 rounded-full mb-4">
                            <Upload className="w-8 h-8 text-blue-600" />
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 mb-2">Upload Financial Documents</h4>
                        <p className="text-sm text-gray-500 mb-4 max-w-xs">
                            Drag and drop your UPI screenshots, Bank PDFs, or receipts here to analyze automatically.
                        </p>
                        <button
                            onClick={() => inputRef.current?.click()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                            type="button"
                            disabled={isProcessing}
                        >
                            Browse Files
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="bg-emerald-100 p-3 rounded-xl">
                                <File className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">{selectedFile.name}</h4>
                                <p className="text-xs text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="text-emerald-600 flex items-center gap-1 font-semibold text-sm mr-2">
                                <CheckCircle className="w-4 h-4" /> Selected
                            </div>
                            <button
                                onClick={removeFile}
                                className="p-2 hover:bg-red-100 rounded-full text-red-500 transition"
                                type="button"
                                disabled={isProcessing}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-2 flex gap-4 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                <span>Supported: PDF, JPG, PNG, CSV</span>
                <span>Max Size: 50MB</span>
            </div>
        </div>
    );
}
