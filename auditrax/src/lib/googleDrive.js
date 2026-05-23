export function getAuthUrl(state) {
  return `https://accounts.google.com/o/oauth2/auth?state=${encodeURIComponent(state)}&response_type=code`;
}

export async function getTokensFromCode(code) {
  return { access_token: null, refresh_token: null };
}

export async function listFolders(tokens) {
  return [];
}

export async function listFilesInFolder(tokens, folderId) {
  return [];
}

export async function downloadFile(tokens, fileId, mimeType) {
  return Buffer.from('');
}

export function getFileType(mimeType, name) {
  if (mimeType?.includes('pdf') || name?.toLowerCase().endsWith('.pdf')) return 'pdf';
  if (mimeType?.includes('document') || name?.toLowerCase().endsWith('.docx')) return 'docx';
  if (name?.toLowerCase().endsWith('.txt')) return 'txt';
  return null;
}
