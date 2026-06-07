/**
 * Utility for managing ShipGate backups on Google Drive v3
 */

export interface GoogleDriveFile {
  id: string;
  name: string;
  createdTime: string;
}

/**
 * Uploads a JSON backup payload to Google Drive using a multipart request
 */
export async function uploadBackupToDrive(accessToken: string, backupData: any): Promise<{ id: string; name: string }> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `shipgate_backup_${timestamp}.json`;

  const metadata = {
    name: filename,
    mimeType: 'application/json',
    description: 'ShipGate Complete Database & Settings Backup File'
  };

  const fileContent = JSON.stringify(backupData, null, 2);
  const boundary = 'shipgate_backup_multipart_boundary';

  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const body = 
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    fileContent +
    closeDelimiter;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: body
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive upload failed: ${response.statusText} (${errText})`);
  }

  const data = await response.json();
  return { id: data.id, name: metadata.name };
}

/**
 * Lists backups in Google Drive matching the shipgate_backup name pattern
 */
export async function listBackupsFromDrive(accessToken: string): Promise<GoogleDriveFile[]> {
  const query = encodeURIComponent("name contains 'shipgate_backup' and name contains '.json' and trashed = false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,createdTime)&orderBy=createdTime+desc`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to list backups from Google Drive: ${response.statusText} (${errText})`);
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Downloads a JSON backup file content by its file ID
 */
export async function downloadBackupFromDrive(accessToken: string, fileId: string): Promise<any> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to download backup: ${response.statusText} (${errText})`);
  }

  return response.json();
}
