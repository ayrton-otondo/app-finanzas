import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function saveCsv(name: string, content: string) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
}

/** The chosen files. Empty when the user cancels. */
export async function pickCsv() {
  const result = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', 'text/plain'], multiple: true });
  return Promise.all((result.assets ?? []).map(async (asset) => ({ name: asset.name, text: await new File(asset.uri).text() })));
}
