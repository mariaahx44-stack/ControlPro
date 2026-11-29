'use strict';

// Self-contained document exporters so prepared installations can export offline.
window.ControlProReport = (() => {
  const encoder = new TextEncoder();
  const xml = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'}[char]))
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
  const currency = value => 'RD$ ' + new Intl.NumberFormat('es-DO', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(value);
  const stages = ['Activo', 'Devuelto'];

  function model(records, period) {
    const details = records.map(row => ({
      title: String(row.title ?? ''), amount: Number(row.amount) || 0,
      stage: String(row.stage ?? ''), created: String(row.created ?? '').slice(0, 10)
    }));
    const summary = stages.map(stage => {
      const matching = details.filter(row => row.stage === stage);
      return {stage, count: matching.length, amount: matching.reduce((sum, row) => sum + row.amount, 0)};
    });
    return {details, summary, period, total: details.reduce((sum, row) => sum + row.amount, 0),
      generated: new Date().toLocaleString('es-DO')};
  }

  function crc32(bytes) {
    let value = 0xffffffff;
    for (const byte of bytes) {
      value ^= byte;
      for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
    }
    return (value ^ 0xffffffff) >>> 0;
  }

  // OOXML files are ZIP packages. Stored entries avoid third-party network dependencies.
  function zip(files, mime) {
    const parts = [], directory = [];
    let offset = 0, directorySize = 0;
    for (const [path, text] of Object.entries(files)) {
      const name = encoder.encode(path), bytes = encoder.encode(text), crc = crc32(bytes);
      const local = new Uint8Array(30 + name.length), view = new DataView(local.buffer);
      view.setUint32(0, 0x04034b50, true);
      view.setUint16(4, 20, true);
      view.setUint16(6, 0x800, true);
      view.setUint16(12, 33, true);
      view.setUint32(14, crc, true);
      view.setUint32(18, bytes.length, true);
      view.setUint32(22, bytes.length, true);
      view.setUint16(26, name.length, true);
      local.set(name, 30);
      const central = new Uint8Array(46 + name.length), cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x800, true);
      cv.setUint16(14, 33, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, bytes.length, true);
      cv.setUint32(24, bytes.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint32(42, offset, true);
      central.set(name, 46);
      parts.push(local, bytes);
      directory.push(central);
      offset += local.length + bytes.length;
      directorySize += central.length;
    }
    const end = new Uint8Array(22), ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, directory.length, true);
    ev.setUint16(10, directory.length, true);
    ev.setUint32(12, directorySize, true);
    ev.setUint32(16, offset, true);
    return new Blob([...parts, ...directory, end], {type: mime});
  }

  const relationships = body => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + body + '</Relationships>';
  const rel = (id, type, target) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/>`;
  const types = body => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' + body + '</Types>';

  function word(report) {
    const paragraph = (text, heading = false) => '<w:p><w:pPr><w:spacing w:after="120"/></w:pPr><w:r>' +
      (heading ? '<w:rPr><w:b/><w:sz w:val="28"/></w:rPr>' : '') +
      `<w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;
    const table = rows => '<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/>' +
      '<w:tblBorders>' + ['top','left','bottom','right','insideH','insideV'].map(edge =>
        `<w:${edge} w:val="single" w:sz="4" w:color="D9D9D9"/>`).join('') + '</w:tblBorders>' +
      '<w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="100" w:type="dxa"/>' +
      '<w:bottom w:w="90" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
      '<w:tblGrid><w:gridCol w:w="3600"/><w:gridCol w:w="1920"/><w:gridCol w:w="1920"/><w:gridCol w:w="1920"/></w:tblGrid>' +
      rows.map((row, index) => '<w:tr>' + (index === 0 ? '<w:trPr><w:tblHeader/></w:trPr>' : '') +
        row.map(text => '<w:tc><w:tcPr>' + (index === 0 ? '<w:shd w:fill="EDE5F2"/>' : '') +
          '</w:tcPr>' + paragraph(text) + '</w:tc>').join('') + '</w:tr>').join('') + '</w:tbl>';
    const body = paragraph('mariah.x44', true) + paragraph('Reporte de alquileres', true) +
      paragraph(report.period) + paragraph('Generado el ' + report.generated) +
      paragraph('Montos contratados en pesos dominicanos. No equivalen a cobros recibidos.') +
      paragraph('Resumen por estado', true) +
      table([['Estado','Cantidad','Contratado',''], ...report.summary.map(row =>
        [row.stage, String(row.count), currency(row.amount), ''])]) +
      paragraph('Total de alquileres ' + report.details.length + ' · Total contratado ' + currency(report.total)) +
      paragraph('Detalle de alquileres', true) +
      (report.details.length ? table([['Contrato / cliente / vehículo','Monto RD$','Estado','Inicio'], ...report.details.map(row =>
        [row.title, currency(row.amount), row.stage, row.created])]) : paragraph('Sin alquileres para los filtros seleccionados.'));
    return zip({
      '[Content_Types].xml': types('<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'),
      '_rels/.rels': relationships(rel('rId1','officeDocument','word/document.xml')),
      'word/document.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body +
        '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>'
    }, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

  function excel(report) {
    const sheet = rows => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<cols><col min="1" max="1" width="45" customWidth="1"/><col min="2" max="4" width="24" customWidth="1"/></cols><sheetData>' +
      rows.map((row, index) => `<row r="${index+1}">` + row.map((value, column) => {
        const ref = String.fromCharCode(65 + column) + (index + 1);
        if (typeof value === 'number') return `<c r="${ref}"${column === 2 || (column === 1 && rows[0][0] === 'Contrato / cliente / vehículo') ? ' s="1"' : ''}><v>${value}</v></c>`;
        return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
      }).join('') + '</row>').join('') + '</sheetData></worksheet>';
    const summary = [['Estado','Cantidad','Monto RD$'], ...report.summary.map(row => [row.stage,row.count,row.amount]),
      ['Total',report.details.length,report.total], [], [report.period], ['Generado el ' + report.generated]];
    const details = [['Contrato / cliente / vehículo','Monto RD$','Estado','Inicio'], ...report.details.map(row =>
      [row.title,row.amount,row.stage,row.created])];
    return zip({
      '[Content_Types].xml': types('<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        [1,2].map(n => `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'),
      '_rels/.rels': relationships(rel('rId1','officeDocument','xl/workbook.xml')),
      'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        '<sheet name="Resumen" sheetId="1" r:id="rId1"/><sheet name="Alquileres" sheetId="2" r:id="rId2"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': relationships(rel('rId1','worksheet','worksheets/sheet1.xml') + rel('rId2','worksheet','worksheets/sheet2.xml') + rel('rId3','styles','styles.xml')),
      'xl/worksheets/sheet1.xml': sheet(summary),
      'xl/worksheets/sheet2.xml': sheet(details),
      'xl/styles.xml': '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;RD$ &quot;#,##0.00"/></numFmts>' +
        '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>' +
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
    }, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  function pdf(report) {
    // Courier and WinAnsi keep Spanish accents available in standard PDF viewers.
    const encoded = text => Array.from(String(text), char => {
      const code = char.codePointAt(0);
      if (code >= 32 && code <= 255) return char;
      if (char === '\n' || char === '\r' || char === '\t') return ' ';
      return ({'€':'\x80','–':'-','—':'-','’':"'",'“':'"','”':'"'})[char] ?? '?';
    }).join('').replace(/[\\()]/g, '\\$&');
    const wrap = text => String(text).match(/[^\r\n]{1,86}|[\r\n]/g)?.map(line => /[\r\n]/.test(line) ? '' : line) ?? [''];
    const lines = ['REPORTE DE ALQUILERES', report.period, 'Generado el ' + report.generated,
      'Montos contratados en pesos dominicanos. No equivalen a cobros recibidos.', '', 'RESUMEN POR ESTADO',
      ...report.summary.map(row => `${row.stage.padEnd(20)} ${String(row.count).padStart(6)}     ${currency(row.amount)}`),
      '', `Total de alquileres ${report.details.length} | Total contratado ${currency(report.total)}`, '', 'DETALLE DE ALQUILERES'];
    if (!report.details.length) lines.push('Sin alquileres para los filtros seleccionados.');
    for (const row of report.details) {
      lines.push(...wrap(row.title), ...wrap(`${currency(row.amount)} | ${row.stage} | Inicio ${row.created}`), '');
    }
    const objects = [], pages = [];
    const add = value => { objects.push(value); return objects.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>');
    add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
    for (let start = 0; start < lines.length; start += 44) {
      const index = pages.length + 1;
      const chunk = lines.slice(start, start + 44);
      const content = 'BT /F1 15 Tf 42 752 Td (mariah.x44) Tj /F1 10 Tf 0 -27 Td ' +
        chunk.map((line, n) => `${n ? '0 -15 Td ' : ''}(${encoded(line)}) Tj`).join('\n') +
        ` ET BT /F1 9 Tf 42 30 Td (Pagina ${index} - Datos autorizados de este equipo) Tj ET`;
      const stream = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
      pages.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${stream} 0 R >>`));
    }
    objects[1] = `<< /Type /Pages /Kids [${pages.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
    let result = '%PDF-1.4\n', offsets = [0];
    objects.forEach((object, index) => { offsets.push(result.length); result += `${index+1} 0 obj\n${object}\nendobj\n`; });
    const xref = result.length;
    result += `xref\n0 ${objects.length+1}\n0000000000 65535 f \n` + offsets.slice(1).map(offset =>
      String(offset).padStart(10,'0') + ' 00000 n \n').join('') +
      `trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new Blob([Uint8Array.from(result, char => char.charCodeAt(0))], {type: 'application/pdf'});
  }

  function create(format, records, period) {
    const report = model(records, period);
    const exporters = {pdf, docx: word, xlsx: excel};
    if (!Object.hasOwn(exporters, format)) throw Error('Selecciona un formato de reporte válido.');
    return exporters[format](report);
  }
  return Object.freeze({create});
})();
