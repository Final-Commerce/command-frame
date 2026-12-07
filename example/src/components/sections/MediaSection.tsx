import { useState, type ChangeEvent } from 'react';
import { renderClient as command } from '@final-commerce/command-frame';
import type { UploadMediaParams } from '@final-commerce/command-frame';
import { CommandSection } from '../CommandSection';
import { CommandResult } from './CommandResult';
import { useCommandRunner } from './useCommandRunner';
import './Sections.css';

interface MediaSectionProps {
  isInIframe: boolean;
}

export function MediaSection({ isInIframe }: MediaSectionProps) {
  const { loading, responses, run } = useCommandRunner(isInIframe);
  const [file, setFile] = useState<UploadMediaParams | null>(null);

  const pickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    if (!picked) return;
    const reader = new FileReader();
    reader.onload = () => {
      // A data URL is "data:<type>;base64,<content>": the command takes the content only.
      const dataUrl = String(reader.result);
      setFile({
        base64: dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl,
        filename: picked.name,
        mimeType: picked.type || 'application/octet-stream',
      });
    };
    reader.readAsDataURL(picked);
  };

  return (
    <div className="section-content">
      <CommandSection title="Upload Media">
        <p className="section-description">
          Uploads a file and returns its public URL. Needs a connection, and can take several seconds for an image. Put
          the URL in a product's images with saveProduct.
        </p>
        <div className="form-group">
          <div className="form-field">
            <label>File:</label>
            <input type="file" accept="image/*" onChange={pickFile} />
          </div>
        </div>
        <button
          onClick={() => file && run('upload', () => command.uploadMedia(file))}
          disabled={!file || loading.upload}
          className="btn btn--primary"
        >
          {loading.upload ? 'Uploading...' : 'Upload Media'}
        </button>
        <CommandResult text={responses.upload} />
      </CommandSection>
    </div>
  );
}
