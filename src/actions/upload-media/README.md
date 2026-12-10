# uploadMedia

Uploads a file through the host and returns its public URL. Payload is base64-encoded body plus metadata.

Answered by the Manage host and, on a station, by the POS. On a station the file goes to the company's file store, the upload needs a connection, and `folder` is not used. Put the returned `url` in a product's or variant's `images` with `saveProduct`.

**Action label:** a control whose press calls `uploadMedia` carries `data-final-action="upload-media"`.

## Parameters

### `UploadMediaParams`

```typescript
interface UploadMediaParams {
  base64: string;
  filename: string;
  mimeType: string;
  folder?: string;
}
```

- `base64`: Raw base64 (no `data:image/...;base64,` prefix unless the host documents otherwise).
- `filename`, `mimeType`: Required for the upload.
- `folder`: Optional target folder label; the host applies its own default when omitted.
- Keep payloads within host limits; very large files may exceed postMessage limits.

## Response

### `UploadMediaResponse`

```typescript
interface UploadMediaResponse {
  success: boolean;
  url: string;
  id?: string | null;
  filename?: string;
  mimeType?: string;
  size?: number;
  width?: number | null;
  height?: number | null;
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

await command.uploadMedia({
  base64: '...',
  filename: 'banner.png',
  mimeType: 'image/png',
  folder: 'extensions',
});
```

## Notes

- Optional on `ManageProviderActions`.
