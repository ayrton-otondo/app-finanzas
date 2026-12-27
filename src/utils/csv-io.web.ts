import * as DocumentPicker from 'expo-document-picker';

/** Opens the share sheet on phones (Save to Files, Mail…) and downloads the file elsewhere. */
export async function saveCsv(name: string, content: string) {
  const file = new File([content], name, { type: 'text/csv' });
  const phone = window.matchMedia('(pointer: coarse)').matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The chosen files. Empty when the user cancels. */
export async function pickCsv() {
  const result = await DocumentPicker.getDocumentAsync({ type: ['.csv', 'text/csv', 'text/plain'], base64: false, multiple: true });
  return Promise.all((result.assets ?? []).map(async (asset) => ({ name: asset.name, text: (await asset.file?.text()) ?? '' })));
}
