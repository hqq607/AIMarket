export function wrapHtmlTemplate(content: string) {
  return `
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>活动页</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
            background: #f9f9f9;
            padding: 20px;
            color: #333;
          }
          .container {
            background: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 0 12px rgba(0,0,0,0.1);
          }
          h1 {
            color: #0066cc;
          }
        </style>
      </head>
      <body>
        <div class="container">
          ${content.replace(/\n/g, '<br/>')}
        </div>
      </body>
    </html>
  `;
}
