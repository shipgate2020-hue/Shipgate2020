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

/**
 * Creates a folder named "ShipGate Receipts" if it doesn't exist, and returns its ID
 */
export async function getOrCreateReceiptsFolder(accessToken: string): Promise<string> {
  const query = encodeURIComponent("name = 'ShipGate Receipts' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id)`;
  
  const listResponse = await fetch(listUrl, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });
  
  if (listResponse.ok) {
    const listData = await listResponse.json();
    if (listData.files && listData.files.length > 0) {
      return listData.files[0].id;
    }
  }
  
  // Create folder
  const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'ShipGate Receipts',
      mimeType: 'application/vnd.google-apps.folder',
      description: 'ShipGate Bank Receipts and Payment Proofs'
    })
  });
  
  if (!createResponse.ok) {
    const errText = await createResponse.text();
    throw new Error(`Failed to create Google Drive folder: ${errText}`);
  }
  
  const createData = await createResponse.json();
  return createData.id;
}

/**
 * Creates or gets a subfolder by date (YYYY-MM-DD) inside a parent folder ID
 */
export async function getOrCreateDateFolder(accessToken: string, parentId: string, dateStr: string): Promise<string> {
  const query = encodeURIComponent(`name = '${dateStr}' and '${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id)`;
  
  const listResponse = await fetch(listUrl, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });
  
  if (listResponse.ok) {
    const listData = await listResponse.json();
    if (listData.files && listData.files.length > 0) {
      return listData.files[0].id;
    }
  }
  
  // Create subfolder
  const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: dateStr,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
      description: `ShipGate bank receipts uploaded on ${dateStr}`
    })
  });
  
  if (!createResponse.ok) {
    const errText = await createResponse.text();
    throw new Error(`Failed to create Google Drive date subfolder: ${errText}`);
  }
  
  const createData = await createResponse.json();
  return createData.id;
}

/**
 * Uploads an image or PDF file (Base64 data URL) to Google Drive receipts folder
 */
export async function uploadReceiptToDrive(
  accessToken: string,
  base64Data: string,
  orderId: string,
  orderDate?: string
): Promise<{ id: string; webViewLink: string; webContentLink: string }> {
  const match = base64Data.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Invalid Base64 file format');
  }
  
  const mimeType = match[1];
  const base64Bytes = match[2];
  
  let ext = 'png';
  if (mimeType.includes('pdf')) ext = 'pdf';
  else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = 'jpg';
  else if (mimeType.includes('webp')) ext = 'webp';
  
  // Name file using orderId as requested
  const filename = `${orderId}.${ext}`;
  
  let dateStr = new Date().toISOString().split('T')[0];
  if (orderDate) {
    try {
      const d = new Date(orderDate);
      if (!isNaN(d.getTime())) {
        dateStr = d.toISOString().split('T')[0];
      }
    } catch (e) {
      console.error('Error parsing order date, defaulting to current:', e);
    }
  }
  
  let targetFolderId: string | null = null;
  try {
    const rootFolderId = await getOrCreateReceiptsFolder(accessToken);
    targetFolderId = await getOrCreateDateFolder(accessToken, rootFolderId, dateStr);
  } catch (e) {
    console.error('Error getting/creating date subfolder, uploading to root or fallback:', e);
  }
  
  const metadata: any = {
    name: filename,
    mimeType: mimeType,
    description: `Bank payment receipt for ShipGate order ${orderId} (Dated: ${dateStr})`
  };
  
  if (targetFolderId) {
    metadata.parents = [targetFolderId];
  }
  
  const boundary = 'shipgate_receipt_multipart_boundary';
  
  const metadataPart = new Blob([
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(metadata) + '\r\n'
  ], { type: 'application/json' });
  
  const filePart = new Blob([
    `Content-Type: ${mimeType}\r\nContent-Transfer-Encoding: base64\r\n\r\n` + base64Bytes + '\r\n'
  ], { type: mimeType });
  
  const multipartBlob = new Blob([
    `--${boundary}\r\n`,
    metadataPart,
    `\r\n--${boundary}\r\n`,
    filePart,
    `\r\n--${boundary}--`
  ]);
  
  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: multipartBlob
  });
  
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive receipt upload failed: ${response.statusText} (${errText})`);
  }
  
  const data = await response.json();
  return {
    id: data.id,
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
    webContentLink: data.webContentLink || `https://drive.google.com/uc?export=download&id=${data.id}`
  };
}
