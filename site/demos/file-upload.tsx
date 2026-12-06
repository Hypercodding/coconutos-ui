'use client';
import { FileDropzone, FileList, FileRow } from '@coconutos/ui';

export default function FileUploadDemo() {
  return (
    <div className="demo-stack" style={{ maxWidth: 560 }}>
      <FileDropzone onFiles={(files) => console.log(files)} hint="PDF, images or ZIP, up to 25 MB" height={150} />
      <FileList>
        <FileRow name="Home page design v2.fig" size={4_200_000} kind="FIG" />
        <FileRow name="Meeting notes 26 Nov.pdf" size={340_000} kind="PDF" state="uploading" progress={62} />
        <FileRow name="Clinic photos.zip" size={86_000_000} kind="ZIP" state="checking" />
        <FileRow name="contract-old.docx" size={120_000} kind="DOC" state="error" error="Word files can't be signed. Upload a PDF." />
      </FileList>
    </div>
  );
}
