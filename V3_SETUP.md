# Как включить NeuralEdge V3

Сайт статический, а ключ API должен быть секретным, поэтому нужен Cloudflare Worker.

1. Получите ключ в Claude Console (https://platform.claude.com) и поставьте там лимит расходов. Каждый разбор платный.
2. В `worker/wrangler.toml` замените `ALLOWED_ORIGIN` на адрес своего сайта.
3. В папке `worker`:

       npx wrangler login
       npx wrangler secret put ANTHROPIC_API_KEY
       npx wrangler deploy

4. Скопируйте выданный адрес вида `https://neuraledge-v3.<имя>.workers.dev`
   и вставьте в `scripts/v3.js`: `const ENDPOINT = window.V3_ENDPOINT || "АДРЕС";`
5. Залейте сайт как обычно.

Пока адрес пустой, V3 пишет «ещё не подключена» и ничего не выдумывает.

Проверка Origin и лимит по IP отсекают случайные злоупотребления, но не целенаправленные.
Главная защита кошелька — лимит расходов в Console.
