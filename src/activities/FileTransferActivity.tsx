import React, { useEffect, useRef, useState } from 'react';
import { ButtonHints, PageHeader, StatusBar } from '../components/EInkChrome';
import { CrossPointSettings, LogicalButton, VirtualBook } from '../types';
import { parseUploadedBook } from '../data/books';

interface FileTransferActivityProps {
  settings: CrossPointSettings;
  lastButtonEvent: { btn: LogicalButton; seq: number } | null;
  onButton: (btn: LogicalButton) => void;
  onBookUploaded: (book: VirtualBook) => void;
  onOpenBook: (bookId: string) => void;
  onBack: () => void;
}

export const FileTransferActivity: React.FC<FileTransferActivityProps> = ({
  settings,
  lastButtonEvent,
  onButton,
  onBookUploaded,
  onOpenBook,
  onBack,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>('Ready for EPUB, TXT, or Markdown upload');
  const [lastUploaded, setLastUploaded] = useState<VirtualBook | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!lastButtonEvent) return;
    if (lastButtonEvent.btn === 'Back') onBack();
    else if (lastButtonEvent.btn === 'Confirm') {
      if (lastUploaded) onOpenBook(lastUploaded.id);
      else inputRef.current?.click();
    }
  }, [lastButtonEvent, lastUploaded, onBack, onOpenBook]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setStatus(`Parsing ${file.name}…`);
    try {
      const book = await parseUploadedBook(file);
      onBookUploaded(book);
      setLastUploaded(book);
      setStatus(`Saved "${book.title}" (${book.chapters.length} ch) to /Books/`);
    } catch {
      setStatus(`Failed to parse ${file.name}. Ensure valid .epub or .txt.`);
    }
  };

  return (
    <>
      <StatusBar settings={settings} leftLabel="File Transfer" />
      <PageHeader title="File Transfer" subtitle="Local Web Upload" />

      <div
        className="cm-body"
        style={{ padding: 20, gap: 16, overflowY: 'auto', justifyContent: 'space-between' }}
      >
        <div
          style={{
            border: '2px solid var(--ink)',
            padding: 14,
            fontSize: 13,
            lineHeight: 1.45,
          }}
        >
          <div style={{ fontWeight: 800, textTransform: 'uppercase', fontSize: 11, letterSpacing: '0.1em' }}>
            Wi-Fi / Browser SD Bridge
          </div>
          <div style={{ marginTop: 6 }}>
            On hardware, CrossMux hosts an HTTP server at <strong>crosspoint.local</strong>. In this
            web workbench, drop or select an <code>.epub</code>, <code>.txt</code>, or{' '}
            <code>.md</code> file below to copy it straight into the virtual SD card.
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          style={{
            flex: 1,
            minHeight: 170,
            border: '2px dashed var(--ink)',
            background: dragging ? 'var(--ink)' : 'transparent',
            color: dragging ? 'var(--paper)' : 'var(--ink)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            textAlign: 'center',
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>Select or Drop Book File</div>
            <div style={{ fontSize: 12, marginTop: 6, opacity: 0.78 }}>
              Supports .epub, .txt, .md, .xhtml
            </div>
            <div
              style={{
                display: 'inline-block',
                marginTop: 14,
                padding: '7px 14px',
                border: '2px solid currentColor',
                fontWeight: 800,
                fontSize: 12,
                textTransform: 'uppercase',
              }}
            >
              Choose File
            </div>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".epub,.txt,.md,.xhtml,.html"
          style={{ display: 'none' }}
          onChange={(e) => void handleFiles(e.target.files)}
        />

        <div
          style={{
            borderTop: '2px solid var(--ink)',
            paddingTop: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <span>{status}</span>
          {lastUploaded && (
            <button
              type="button"
              onClick={() => onOpenBook(lastUploaded.id)}
              style={{
                border: '2px solid var(--ink)',
                background: 'var(--ink)',
                color: 'var(--paper)',
                padding: '5px 12px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Read Now
            </button>
          )}
        </div>
      </div>

      <ButtonHints
        settings={settings}
        labels={['Back', lastUploaded ? 'Read' : 'Upload', '', '']}
        onPress={onButton}
      />
    </>
  );
};
