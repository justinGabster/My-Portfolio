"use client";
import { useState, useRef, useEffect } from "react";

export default function ImageUploader({ name = "image_file" }: { name?: string }) {
  const [selectedFiles, setSelectedFiles] = useState<{ file: File; preview: string }[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      selectedFiles.forEach(sf => dataTransfer.items.add(sf.file));
      fileInputRef.current.files = dataTransfer.files;
    }
  }, [selectedFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setSelectedFiles(files.map(file => ({ file, preview: URL.createObjectURL(file) })));
    }
  };

  const moveFile = (e: React.MouseEvent, index: number, dir: number) => {
    e.stopPropagation();
    const newFiles = [...selectedFiles];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index + dir];
    newFiles[index + dir] = temp;
    setSelectedFiles(newFiles);
  };

  const removeFile = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const newFiles = [...selectedFiles];
    URL.revokeObjectURL(newFiles[index].preview);
    newFiles.splice(index, 1);
    setSelectedFiles(newFiles);
    
    if (newFiles.length === 0 && fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDropItem = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent container drop (file upload)
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newFiles = [...selectedFiles];
    const draggedItem = newFiles[draggedIndex];
    newFiles.splice(draggedIndex, 1);
    newFiles.splice(index, 0, draggedItem);
    setSelectedFiles(newFiles);
    setDraggedIndex(null);
  };

  return (
    <div 
      className={`border-2 border-dashed p-6 min-h-[150px] flex flex-col items-center justify-center cursor-pointer transition-colors duration-300 ${isDragging ? 'border-[#ff1a1a] bg-[#ff1a1a]/5' : 'border-[#1e1e1e] bg-[#050505] hover:border-[#cc0000]'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files || []);
        if (files.length > 0) {
          setSelectedFiles(files.map(file => ({ file, preview: URL.createObjectURL(file) })));
        }
      }}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        name={name} 
        ref={fileInputRef} 
        multiple
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
      {selectedFiles.length > 0 ? (
        <div className="relative w-full flex flex-col items-center">
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide max-w-full w-full justify-start md:justify-center">
            {selectedFiles.map((sf, idx) => (
              <div 
                key={idx} 
                className={`relative shrink-0 w-32 h-32 border border-[#1e1e1e] group/item overflow-hidden ${draggedIndex === idx ? 'opacity-50' : 'opacity-100'}`} 
                onClick={(e) => e.stopPropagation()}
                draggable
                onDragStart={(e) => {
                  setDraggedIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                onDrop={(e) => handleDropItem(e, idx)}
                onDragEnd={() => setDraggedIndex(null)}
              >
                <img src={sf.preview} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover pointer-events-none" />
                <div className="absolute top-0 right-0 left-0 bg-[#050505]/90 p-1 flex justify-between items-center opacity-0 group-hover/item:opacity-100 transition-opacity">
                  <div className="flex gap-1">
                    <button type="button" onClick={(e) => moveFile(e, idx, -1)} disabled={idx === 0} className="text-[#aaaaaa] hover:text-[#f0f0f0] disabled:opacity-30 px-2 border border-[#1e1e1e]">&lt;</button>
                    <button type="button" onClick={(e) => moveFile(e, idx, 1)} disabled={idx === selectedFiles.length - 1} className="text-[#aaaaaa] hover:text-[#f0f0f0] disabled:opacity-30 px-2 border border-[#1e1e1e]">&gt;</button>
                  </div>
                  <button type="button" onClick={(e) => removeFile(e, idx)} className="text-[#ff1a1a] hover:text-[#cc0000] px-2 font-bold font-mono">X</button>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} className="mt-4 font-[family-name:var(--font-mono)] text-[#aaaaaa] hover:text-[#f0f0f0] text-[10px] uppercase tracking-widest border border-[#1e1e1e] px-4 py-2 bg-[#111] hover:border-[#444] transition-colors">
            [ Change Selection ]
          </button>
        </div>
      ) : (
        <div className="text-[#aaaaaa] font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-center flex flex-col items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#cc0000]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <span>Drag & Drop an image here <br/> <span className="text-[#444]">or click to browse</span></span>
        </div>
      )}
    </div>
  );
}
