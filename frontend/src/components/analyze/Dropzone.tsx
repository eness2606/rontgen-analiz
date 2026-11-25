'use client';

import { useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ImageUp } from 'lucide-react';
import { ACCEPTED_TYPES, validateImageFile } from '@/lib/validate-file';
import { useFocusOnMount } from './useFocusOnMount';

export function Dropzone({ onFile, autoFocus = false }: { onFile: (file: File) => void; autoFocus?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useFocusOnMount<HTMLButtonElement>(autoFocus);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  function take(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    onFile(file);
  }

  return (
    <div>
      <motion.div
        animate={{ scale: dragging ? 1.01 : 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          take(e.dataTransfer.files);
        }}
        className={`bg-grid flex min-h-80 flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors duration-200 sm:min-h-96 ${
          dragging
            ? 'border-accent bg-accent/5 shadow-[0_0_40px_-8px_var(--color-accent)]'
            : 'border-border bg-black/40'
        }`}
      >
        <span className="grid size-14 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/30">
          <ImageUp aria-hidden className="size-6" />
        </span>
        <div>
          <p className="text-lg font-semibold">{dragging ? 'Bırakın, analiz başlasın' : 'Röntgen görüntüsünü buraya sürükleyin'}</p>
          <p className="mt-1 text-sm text-muted">ya da bilgisayarınızdan seçin</p>
        </div>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-describedby={error ? errorId : undefined}
          className="min-h-11 cursor-pointer rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition-colors duration-200 hover:bg-accent-strong"
        >
          Dosya seç
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            take(e.target.files);
            e.target.value = '';
          }}
        />
      </motion.div>
      {error && (
        <p id={errorId} role="alert" className="mt-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-2.5 text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
