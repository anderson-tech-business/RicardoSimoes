# Ricardo Simões Cabeleireiros — Demo 3 em 1

Demonstração interativa (pt-BR, mobile-first) que une:

1. **Site público** — hero com nota 4,9 ★ / 785 avaliações, cardápio de serviços por categoria, avaliações e localização.
2. **Agendamento online** — serviço → dia/horário livre → nome e WhatsApp → confirmação com:
   - **Adicionar ao Google Agenda** (link pré-preenchido, fuso `America/Sao_Paulo`);
   - **Salvar na Agenda do Celular (.ics)** com lembrete `VALARM -PT2H` (iPhone, Samsung, Android, Outlook);
   - **Enviar Comprovante no WhatsApp** para `wa.me/5511994184799`.
3. **Painel do Salão (Demo)** — KPIs (agendamentos do dia, faturamento previsto dia/semana, ocupação, lembretes ativos), agenda dia/semana com filtros e ações (Concluído, Cancelar, WhatsApp), serviços mais agendados, faturamento por categoria e bloqueio de horários.

Alterne entre as visões pelo seletor **Cliente | Salão** no topo ou por **Área do Salão / Painel Admin** no rodapé.
Link direto para o painel: `?modo=painel`.

O estado fica em `localStorage` e sincroniza entre abas: um agendamento feito na Visão Cliente aparece na hora no painel; cancelar ou bloquear no painel libera ou retira o horário do formulário do cliente. "Restaurar demo" recria a agenda de exemplo.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/index.html (arquivo único, autocontido)
```

`dist/index.html` pode ser aberto direto no navegador ou publicado em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages).

## Dados confirmados na pesquisa

- Endereço, WhatsApp, nota 4,9 / 785 avaliações: base de prospecção (linha 55).
- Horário publicado: terça a sexta 09h30–19h, sábado 09h–19h; salão ativo desde 2009 (CNPJ).

## Ajustes antes de apresentar

- Serviços, durações e preços: `src/lib/data.js` (`SERVICES`) — valores ilustrativos.
- Depoimentos: `REVIEWS` em `src/lib/data.js` — exemplos; trocar por avaliações reais do Google.
- Atendimentos simultâneos por horário: `CAPACITY` (padrão 2).

## Fotos e vídeos

`public/media` traz fotos e vídeos ilustrativos (banco gratuito Unsplash, licença Unsplash; os vídeos foram montados a partir dessas fotos).
Para usar as fotos reais do salão, substitua os arquivos mantendo os nomes. Ao publicar, envie a pasta `dist/` inteira (`index.html` + `media/`).
Guia de tokens e componentes: `DESIGN-SYSTEM.md`.
