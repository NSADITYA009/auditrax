import { google } from "googleapis";
import { env } from "../config/env.js";

export function createOAuth2Client() {
  return new google.auth.OAuth2(
    env.googleClientId,
    env.googleClientSecret,
    env.googleDriveCallbackUrl
  );
}

// state = JSON string with org_id so callback knows who this is for
export function getAuthUrl(state) {
  const client = createOAuth2Client();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/drive.readonly"],
    state,
  });
}

export async function getTokensFromCode(code) {
  const client = createOAuth2Client();
  const { tokens } = await client.getToken(code);
  return tokens;
}

export function createDriveClient(tokens) {
  const auth = createOAuth2Client();
  auth.setCredentials(tokens);
  return google.drive({ version: "v3", auth });
}

export async function listFilesInFolder(tokens, folderId) {
  const drive = createDriveClient(tokens);
  const files = [];
  let pageToken = null;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "nextPageToken, files(id, name, mimeType, modifiedTime, size)",
      pageSize: 100,
      pageToken,
    });
    if (res.data.files) files.push(...res.data.files);
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return files;
}

export async function listFolders(tokens) {
  const drive = createDriveClient(tokens);
  const res = await drive.files.list({
    q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false",
    fields: "files(id, name)",
    pageSize: 100,
    orderBy: "name",
  });
  return res.data.files || [];
}

export async function downloadFile(tokens, fileId, mimeType) {
  const drive = createDriveClient(tokens);

  const googleDocTypes = {
    "application/vnd.google-apps.document": "application/pdf",
    "application/vnd.google-apps.spreadsheet": "application/pdf",
    "application/vnd.google-apps.presentation": "application/pdf",
  };

  if (googleDocTypes[mimeType]) {
    const res = await drive.files.export(
      { fileId, mimeType: googleDocTypes[mimeType] },
      { responseType: "arraybuffer" }
    );
    return Buffer.from(res.data);
  }

  const res = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "arraybuffer" }
  );
  return Buffer.from(res.data);
}

export function getFileType(mimeType, fileName) {
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType === "application/vnd.google-apps.document") return "gdoc";
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "docx";
  if (mimeType === "text/plain") return "txt";

  const ext = fileName?.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "docx";
  if (ext === "txt") return "txt";

  return null;
}