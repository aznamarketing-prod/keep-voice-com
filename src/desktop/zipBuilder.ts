/**
 * Zero-dependency pure TypeScript PKZIP archive builder (STORE method with CRC-32)
 * supporting UTF-8 filenames and POSIX executable mode attributes (0o100755) so
 * macOS .command launchers unzip as immediately double-clickable scripts.
 */

export interface ZipEntryInput {
  path: string;
  content: string | Uint8Array;
  executable?: boolean | undefined;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i]! = c >>> 0;
  }
  return table;
})();

export function computeCrc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC32_TABLE[(crc ^ data[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(now: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, now.getFullYear());
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = Math.floor(now.getSeconds() / 2);

  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

export function validateZipEntryPath(rawPath: string): string {
  if (!rawPath || typeof rawPath !== 'string') {
    throw new Error('ZIP entry path must be a non-empty string.');
  }
  if (rawPath.includes('\\')) {
    throw new Error(`ZIP entry path must not contain backslashes: "${rawPath}".`);
  }
  for (let i = 0; i < rawPath.length; i++) {
    const code = rawPath.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      throw new Error(`ZIP entry path contains control characters: "${rawPath}".`);
    }
  }
  const cleanPath = rawPath.replace(/^\/+/, '');
  if (!cleanPath || cleanPath.length > 512) {
    throw new Error(`ZIP entry path is empty or too long: "${rawPath}".`);
  }
  if (/^[a-zA-Z]:/.test(cleanPath)) {
    throw new Error(`ZIP entry path must not contain a drive prefix: "${rawPath}".`);
  }
  const segments = cleanPath.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    throw new Error(`ZIP entry path contains unsafe segment: "${rawPath}".`);
  }
  return cleanPath;
}

export function buildZipArchive(entries: ZipEntryInput[], mtime = new Date()): Uint8Array {
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = getDosDateTime(mtime);

  interface PreparedEntry {
    nameBytes: Uint8Array;
    dataBytes: Uint8Array;
    crc32: number;
    localHeaderOffset: number;
    externalAttrs: number;
  }

  const localChunks: Uint8Array[] = [];
  const prepared: PreparedEntry[] = [];
  const seenPaths = new Set<string>();
  let offset = 0;

  for (const entry of entries) {
    const cleanPath = validateZipEntryPath(entry.path);
    const dedupeKey = cleanPath.toLowerCase();
    if (seenPaths.has(dedupeKey)) {
      throw new Error(`Duplicate ZIP entry path: "${cleanPath}".`);
    }
    seenPaths.add(dedupeKey);
    const nameBytes = encoder.encode(cleanPath);
    const dataBytes =
      typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content;
    const crc32 = computeCrc32(dataBytes);

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression method: 0 (STORE)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc32, true);
    lv.setUint32(18, dataBytes.length, true); // Compressed size
    lv.setUint32(22, dataBytes.length, true); // Uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    const unixMode = entry.executable ? 0o100755 : 0o100644;
    const externalAttrs = (unixMode << 16) >>> 0;

    prepared.push({
      nameBytes,
      dataBytes,
      crc32,
      localHeaderOffset: offset,
      externalAttrs,
    });

    localChunks.push(localHeader, dataBytes);
    offset += localHeader.length + dataBytes.length;
  }

  const centralDirectoryStart = offset;
  const centralChunks: Uint8Array[] = [];
  let centralSize = 0;

  for (const item of prepared) {
    const cd = new Uint8Array(46 + item.nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central file header signature
    cv.setUint16(4, 0x0314, true); // Version made by: Unix (3) + spec 2.0 (20)
    cv.setUint16(6, 20, true); // Version needed to extract
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression method: STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, item.crc32, true);
    cv.setUint32(20, item.dataBytes.length, true);
    cv.setUint32(24, item.dataBytes.length, true);
    cv.setUint16(28, item.nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra field length
    cv.setUint16(32, 0, true); // File comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal file attributes
    cv.setUint32(38, item.externalAttrs, true); // POSIX mode bits in upper 16 bits
    cv.setUint32(42, item.localHeaderOffset, true);
    cd.set(item.nameBytes, 46);

    centralChunks.push(cd);
    centralSize += cd.length;
  }

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true); // Disk number
  ev.setUint16(6, 0, true); // Central dir start disk
  ev.setUint16(8, prepared.length, true);
  ev.setUint16(10, prepared.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, centralDirectoryStart, true);
  ev.setUint16(20, 0, true); // Comment length

  const totalSize = centralDirectoryStart + centralSize + eocd.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;

  for (const chunk of localChunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  for (const chunk of centralChunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  output.set(eocd, cursor);

  return output;
}
