# Gerador de Orçamentos 

Aplicação web simples para criar, editar e imprimir propostas comerciais de fornecimento de concreto.

## Recursos

- Preenche automaticamente a data atual.
- Permite informar CPF ou CNPJ do cliente.
- Adiciona e edita itens com FCK, slump, brita, quantidade e preço por m³.
- Calcula o total somando quantidade × preço de cada item.
- Permite mostrar ou ocultar o subtotal.
- Abre orçamentos existentes em PDF, JSON ou HTML para edição.
- Salva os dados do orçamento em um arquivo JSON editável.
- Imprime a proposta ou salva em PDF, com o nome sugerido `ORÇAMENTO [NOME DO CLIENTE]`.
- Inclui as condições comerciais, contato e dados.

## Como usar

1. Baixe os arquivos do projeto e mantenha `index.html`, `logo.png` e `2026.png` na mesma pasta.
2. Abra `index.html` em um navegador.
3. Preencha os dados do cliente e do orçamento.
4. Para continuar um orçamento salvo, use **Abrir PDF/dados**.
5. Para salvar uma cópia editável, use **Salvar dados**.
6. Para gerar o documento, clique em **Imprimir / salvar em PDF** e escolha **Salvar como PDF**.

## Leitura de PDF

A leitura de PDF usa [PDF.js](https://mozilla.github.io/pdf.js/) carregado pela internet. O arquivo é processado no navegador. PDFs digitalizados como imagem, sem texto selecionável, não conseguem preencher os campos automaticamente.

## Arquivos do projeto

- `index.html` — aplicação, estilos e funções.
- `logo.png` — logotipo exibido na proposta.
- `2026.png` — arte de fundo usada na página impressa.

## Tecnologias

HTML, CSS e JavaScript, sem servidor ou instalação. A leitura de PDFs usa PDF.js; os demais recursos funcionam diretamente no navegador.

## Créditos

Desenvolvido por Hugoow, com apoio de inteligência artificial (OpenAI Codex).
