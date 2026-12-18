import { test } from 'vitest';
import assert from 'node:assert/strict';
import { buildZipArchive, computeCrc32, validateZipEntryPath } from './zipBuilder';

test('computeCrc32 matches standard IEEE 802.3 vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('buildZipArchive produces valid PKZIP headers, EOCD, and POSIX executable bits', () => {
  const zip = buildZipArchive([
    { path: 'folder/hello.txt', content: 'Hello World', executable: false },
    { path: 'folder/run.command', content: '#!/bin/bash\necho ok\n', executable: true },
  ]);

  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // First local header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);

  // EOCD record in final 22 bytes PK\x05\x06
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), 2); // total entries on disk
  assert.equal(view.getUint16(eocdOffset + 10, true), 2); // total entries

  // Verify central directory executable attribute on second entry
  const cdStart = view.getUint32(eocdOffset + 16, true);
  assert.equal(view.getUint32(cdStart, true), 0x02014b50);
  const firstNameLen = view.getUint16(cdStart + 28, true);
  const secondCd = cdStart + 46 + firstNameLen;
  assert.equal(view.getUint32(secondCd, true), 0x02014b50);
  const extAttrs = view.getUint32(secondCd + 38, true);
  assert.equal((extAttrs >>> 16) & 0o777, 0o755);
});

test('validateZipEntryPath and buildZipArchive reject traversal, backslashes, control chars, drive prefixes, and duplicates', () => {
  assert.equal(validateZipEntryPath('/keep-voice/app.py'), 'keep-voice/app.py');
  for (const bad of [
    '',
    '../evil.txt',
    'a/../../evil.txt',
    'a\\b.txt',
    'C:evil.txt',
    'folder//file.txt',
    'bad\x00name.txt',
  ]) {
    assert.throws(() => validateZipEntryPath(bad), `Expected rejection for "${bad}"`);
    assert.throws(() => buildZipArchive([{ path: bad, content: 'x' }]));
  }
  assert.throws(() =>
    buildZipArchive([
      { path: 'folder/File.txt', content: 'a' },
      { path: 'folder/file.txt', content: 'b' },
    ])
  );
});
