 (() => {
      const prices = { 10: 680, 20: 700, 25: 720, 30: 740, 40: 760 };
      const byId = (id) => document.getElementById(id);
      const byClass = (classe) => document.querySelector(`.${classe}`);
      const allByClass = (classe) => document.querySelectorAll(`.${classe}`);
      const money = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
      const quantityFormat = (value) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);

      function addItem(fck = '25', qty = '0', slump = '13+-3', brita = "1/0", price = String(prices[fck])) {
        const row = document.createElement('div');
        row.className = 'item-row';
        const select = document.createElement('select');
        select.className = 'fck';
        select.setAttribute('aria-label', 'Resistência do concreto');
        Object.keys(prices).forEach((key) => {
          const option = document.createElement('option');
          option.value = key;
          option.textContent = `${key} MPa`;
          option.selected = key === String(fck);
          select.appendChild(option);
        });
        const slumpInput = document.createElement('input');
        slumpInput.className = 'slump'; slumpInput.type = 'text'; slumpInput.value = slump;
        slumpInput.setAttribute('aria-label', 'Slump do concreto');
        const britaInput = document.createElement('input');
        britaInput.className = 'brita';  britaInput.type = 'text'; britaInput.value = brita;
        britaInput.setAttribute('aria-label', 'Brita do concreto');
        const qtyInput = document.createElement('input');
        qtyInput.className = 'qty'; qtyInput.type = 'number'; qtyInput.min = '0.1'; qtyInput.step = '0.1'; qtyInput.value = qty;
        qtyInput.setAttribute('aria-label', 'Quantidade em metros cúbicos');
        const priceInput = document.createElement('input');
        priceInput.className = 'unit-price'; priceInput.type = 'number'; priceInput.min = '0'; priceInput.step = '0.01'; priceInput.value = price;
        priceInput.setAttribute('aria-label', 'Preço por metro cúbico');
        const remove = document.createElement('button');
        remove.className = 'remove-item'; remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', 'Remover item');
        row.append(select, slumpInput, britaInput, qtyInput, priceInput, remove);
        byId('items').appendChild(row);
        render();
      }

      function setText(id, value) { byId(id).textContent = value || '—'; }
      function makeCell(text) { const cell = document.createElement('td'); cell.textContent = text; return cell; }
      function formatDate(value) {
        if (!value) return '—';
        const [year, month, day] = value.split('-');
        return `${day}/${month}/${year}`;
      }

      function todayIsoDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }

      function quoteFileName() {
        const customer = byId('client').value.trim().replace(/[<>:"\/\\|?*\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ');
        return `ORÇAMENTO ${customer || 'SEM CLIENTE'} - F.A MIX`;
      }

      function getQuoteData() {
        return {
          format: 'fa-mix-orcamento',
          version: 1,
          client: byId('client').value,
          documentType: byId('client-document-type').value,
          documentNumber: byId('client-cnpj').value,
          work: byId('work').value,
          attention: byId('attention').value,
          date: byId('date').value,
          items: [...document.querySelectorAll('.item-row')].map((row) => ({
            fck: row.querySelector('.fck').value,
            slump: row.querySelector('.slump').value,
            brita: row.querySelector('.brita').value,
            qty: row.querySelector('.qty').value,
            price: row.querySelector('.unit-price').value
          })),
          includeSubtotal: byId('include-subtotal').checked,
          pump: byId('pump').value,
          payment: byId('payment').value,
          validity: byId('validity').value,
          contact: byId('contact').value,
          responsible: byId('responsible').value,
          includeTax: byId('include-tax').checked,
          taxText: byId('tax-text').value
        };
      }

      function applyQuoteData(source) {
        const data = source?.data || source?.quote || source;
        if (!data || typeof data !== 'object') throw new Error('O arquivo não contém os dados de um orçamento.');
        const setValue = (id, value) => { if (value !== undefined && value !== null) byId(id).value = String(value); };
        setValue('client', data.client);
        setValue('client-document-type', data.documentType || data.documentKind || 'CNPJ');
        setValue('client-cnpj', data.documentNumber ?? data.clientDocument ?? data.cnpj ?? data.cpf);
        setValue('work', data.work);
        setValue('attention', data.attention);
        setValue('date', todayIsoDate());
        setValue('pump', data.pump);
        setValue('payment', data.payment);
        setValue('validity', data.validity);
        setValue('contact', data.contact);
        setValue('responsible', data.responsible);
        setValue('tax-text', data.taxText);
        if (typeof data.includeSubtotal === 'boolean') byId('include-subtotal').checked = data.includeSubtotal;
        if (typeof data.includeTax === 'boolean') byId('include-tax').checked = data.includeTax;

        if (Array.isArray(data.items) && data.items.length) {
          byId('items').replaceChildren();
          data.items.forEach((item) => {
            const fck = String(item.fck ?? '25');
            addItem(fck, String(item.qty ?? '0'), String(item.slump ?? '13+-3'), String(item.brita ?? '1/0'), String(item.price ?? prices[fck] ?? 0));
          });
        }
        render();
      }

      function readHtmlBudget(source) {
        const parsed = new DOMParser().parseFromString(source, 'text/html');
        const value = (id) => parsed.getElementById(id)?.value;
        const items = [...parsed.querySelectorAll('.item-row')].map((row) => ({
          fck: row.querySelector('.fck')?.value,
          slump: row.querySelector('.slump')?.value,
          brita: row.querySelector('.brita')?.value,
          qty: row.querySelector('.qty')?.value,
          price: row.querySelector('.unit-price')?.value
        }));
        return {
          client: value('client'), documentType: value('client-document-type') || 'CNPJ',
          documentNumber: value('client-cnpj'), work: value('work'), attention: value('attention'),
          date: value('date'), items,
          includeSubtotal: parsed.getElementById('include-subtotal')?.checked,
          pump: value('pump'), payment: value('payment'), validity: value('validity'),
          contact: value('contact'), responsible: value('responsible'),
          includeTax: parsed.getElementById('include-tax')?.checked, taxText: value('tax-text')
        };
      }

      let pdfJsPromise;
      async function getPdfJs() {
        if (!pdfJsPromise) {
          const version = '6.5.438';
          const base = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/`;
          pdfJsPromise = import(`${base}pdf.min.mjs`).then((pdfjs) => {
            pdfjs.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.mjs`;
            return pdfjs;
          });
        }
        return pdfJsPromise;
      }

      function cleanPdfText(value) {
        return value.replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
      }

      function betweenLabels(text, start, end) {
        const upper = text.toLocaleUpperCase('pt-BR');
        const startAt = upper.indexOf(start.toLocaleUpperCase('pt-BR'));
        if (startAt < 0) return '';
        const contentAt = startAt + start.length;
        const endAt = end ? upper.indexOf(end.toLocaleUpperCase('pt-BR'), contentAt) : -1;
        return cleanPdfText(text.slice(contentAt, endAt < 0 ? undefined : endAt));
      }

      function parseBrazilianNumber(value) {
        if (!value) return 0;
        const normalized = value.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
        return Number.parseFloat(normalized) || 0;
      }

      function parsePdfItems(text) {
        const found = [];
        const starts = [...text.matchAll(/Concreto\s+usinado\s+FCK\s*(\d{1,2})\s*MPa/gi)];
        starts.forEach((match, index) => {
          const end = starts[index + 1]?.index ?? text.length;
          const segment = text.slice(match.index, end);
          const quantity = segment.match(/([\d.,]+)\s*m(?:³|3)\b/i);
          const slump = segment.match(/\bS\s*\d+\b/i);
          const brita = slump ? segment.slice(slump.index + slump[0].length).match(/\b\d+\s*\/\s*\d+\b/) : null;
          const values = [...segment.matchAll(/R\$\s*([\d.]+,\d{2})/gi)];
          const fck = match[1];
          found.push({
            fck,
            slump: slump ? slump[0].replace(/\s+/g, '') : 'S160',
            brita: brita ? brita[0].replace(/\s+/g, '') : '1/0',
            qty: quantity ? parseBrazilianNumber(quantity[1]) : 0,
            price: values.length ? parseBrazilianNumber(values[0][1]) : (prices[fck] || 0)
          });
        });

        if (!found.length) {
          const legacy = /CONCRETO\s+USINADO\s+(\d{1,2})\s*MPA\s+(S\s*\d+)\s+(?:R\$\s*)?([\d.]+,\d{2})/gi;
          for (const match of text.matchAll(legacy)) {
            const fck = match[1];
            found.push({ fck, slump: match[2].replace(/\s+/g, ''), brita: '1/0', qty: 0, price: parseBrazilianNumber(match[3]) });
          }
        }
        return found;
      }

      async function readPdfBudget(file) {
        const pdfjs = await getPdfJs();
        const bytes = new Uint8Array(await file.arrayBuffer());
        const pdf = await pdfjs.getDocument({ data: bytes, isEvalSupported: false, enableXfa: false }).promise;
        const textParts = [];
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();
          textParts.push(...content.items.map((item) => item.str || '').filter(Boolean));
        }
        const text = cleanPdfText(textParts.join(' '));
        if (text.length < 20) throw new Error('Não encontrei texto selecionável neste PDF.');

        const clientBlock = betweenLabels(text, 'CLIENTE', 'OBRA');
        const documentMatch = clientBlock.match(/\b(CNPJ|CPF)\s*([\d./-]{8,})/i);
        const client = cleanPdfText(clientBlock.replace(/\b(?:CNPJ|CPF)\b.*$/i, ''));
        const dateText = betweenLabels(text, 'DATA', 'A/C');
        const dateMatch = dateText.match(/(\d{2})\/(\d{2})\/(\d{4})/);
        const items = parsePdfItems(text);
        return {
          client,
          documentType: documentMatch?.[1]?.toUpperCase() || 'CNPJ',
          documentNumber: documentMatch?.[2] || '',
          work: betweenLabels(text, 'OBRA', 'DATA'),
          attention: betweenLabels(text, 'A/C', 'ESPECIFICAÇÕES E PREÇOS'),
          date: dateMatch ? `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}` : '',
          items,
          includeSubtotal: /\bSUBTOTAL\b/i.test(text),
          pump: betweenLabels(text, 'BOMBEAMENTO', 'DOMINGOS E FERIADOS'),
          includeTax: /DOMINGOS\s+E\s+FERIADOS/i.test(text),
          taxText: betweenLabels(text, 'DOMINGOS E FERIADOS', 'PAGAMENTO'),
          payment: betweenLabels(text, 'PAGAMENTO', 'VALIDADE'),
          validity: betweenLabels(text, 'VALIDADE', 'CONTATO'),
          contact: betweenLabels(text, 'CONTATO', 'RESPONSÁVEL'),
          responsible: betweenLabels(text, 'RESPONSÁVEL', '')
        };
      }

      function saveQuoteData() {
        const blob = new Blob([JSON.stringify(getQuoteData(), null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${quoteFileName()}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      }

      function render() {
        document.title = quoteFileName();
        setText('out-client', byId('client').value);
        setText('out-cnpj', `${byId('client-document-type').value} ${byId('client-cnpj').value}`);
        setText('out-date', formatDate(byId('date').value));
        setText('out-work', `${byId('work').value || '—'}`);
        setText('out-attention', byId('attention').value);
        setText('out-payment', byId('payment').value);
        setText('out-validity', byId('validity').value);
        setText('out-contact', byId('contact').value);
        setText('out-responsible', byId('responsible').value);
        setText('out-tax', byId('tax-text').value);
        setText('out-pump-condition', byId('pump').value);        

        const rows = [...document.querySelectorAll('.item-row')].map((row) => ({
          fck: row.querySelector('.fck').value,
          slump: row.querySelector('.slump').value,
          brita: row.querySelector('.brita').value,
          qty: Math.max(0, Number(row.querySelector('.qty').value) || 0),
          price: Math.max(0, Number(row.querySelector('.unit-price').value) || 0)
        }));
        const tbody = byId('out-items');
        tbody.replaceChildren();
        let concreteTotal = 0;
        let quantityTotal = 0;
        rows.forEach((item) => {
          const subtotal = item.qty * item.price;
          concreteTotal += subtotal;
          quantityTotal += item.qty;
          const tr = document.createElement('tr');
          const description = makeCell(`Concreto usinado FCK ${item.fck} MPa`);
          const subtotalCell = makeCell(money(subtotal));
          subtotalCell.className = 'subtotal-column';
          tr.append(description, makeCell(item.slump || '—'), makeCell(item.brita || '—'), makeCell(`${quantityFormat(item.qty)} m³`), makeCell(money(item.price)), subtotalCell);
          tbody.appendChild(tr);
        });
        setText('out-total', money(concreteTotal));

        const showSubtotal = byId('include-subtotal').checked;
        byId('proposal').classList.toggle('hide-subtotal', !showSubtotal);
        byClass('totals').hidden = !showSubtotal;
       

        const hastx = byId('include-tax').checked;
        byId('tax').hidden = !hastx;
        byId('tax-textdiv').hidden = !hastx;
      }

      document.querySelectorAll('.editor input, .editor textarea').forEach((input) => input.addEventListener('input', render));
      byId('client-document-type').addEventListener('change', render);
      byId('items').addEventListener('input', (event) => {
        if (event.target.classList.contains('fck') && event.target.closest('.item-row').dataset.priceEdited !== 'true') {
          event.target.closest('.item-row').querySelector('.unit-price').value = prices[event.target.value];
        }
        if (event.target.classList.contains('unit-price')) event.target.closest('.item-row').dataset.priceEdited = 'true';
        render();
      });
      byId('items').addEventListener('change', (event) => {
        if (event.target.classList.contains('fck') && event.target.closest('.item-row').dataset.priceEdited !== 'true') {
          event.target.closest('.item-row').querySelector('.unit-price').value = prices[event.target.value];
        }
        render();
      });
      byId('items').addEventListener('click', (event) => {
        if (event.target.classList.contains('remove-item')) {
          const rows = document.querySelectorAll('.item-row');
          if (rows.length > 1) event.target.closest('.item-row').remove();
          render();
        }
      });
      byId('add-item').addEventListener('click', () => addItem());
      byId('open-budget-button').addEventListener('click', () => byId('budget-file-input').click());
      byId('save-budget-button').addEventListener('click', saveQuoteData);
      byId('budget-file-input').addEventListener('change', async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const extension = file.name.split('.').pop().toLowerCase();
        try {
          let data;
          if (extension === 'pdf' || file.type === 'application/pdf') {
            data = await readPdfBudget(file);
          } else if (extension === 'json' || file.type === 'application/json') {
            data = JSON.parse(await file.text());
          } else if (extension === 'html' || extension === 'htm' || file.type === 'text/html') {
            data = readHtmlBudget(await file.text());
          } else {
            throw new Error('Escolha um arquivo PDF, JSON ou HTML.');
          }
          applyQuoteData(data);
          const itemMessage = Array.isArray(data.items) && data.items.length
            ? ` ${data.items.length} item(ns) carregado(s).`
            : ' Revise os itens e quantidades, pois não foram reconhecidos no arquivo.';
          byId('file-status').textContent = `Orçamento carregado de “${file.name}”.${itemMessage}`;
        } catch (error) {
          byId('file-status').textContent = error.message || 'Não foi possível abrir esse arquivo.';
        } finally {
          event.target.value = '';
        }
      });
      byId('print-button').addEventListener('click', () => window.print());
      byId('date').value = todayIsoDate();
      render();
    })();