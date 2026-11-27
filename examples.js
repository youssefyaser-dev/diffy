export const EXAMPLES = [
  { name: 'Config change', a: 'server {\n  listen 80;\n  server_name shop.example.test;\n  root /var/www/shop;\n  gzip on;\n  client_max_body_size 2m;\n}\n', b: 'server {\n  listen 443 ssl;\n  server_name shop.example.test;\n  root /var/www/shop/public;\n  gzip on;\n  gzip_types text/css application/json;\n  client_max_body_size 8m;\n}\n' },
  { name: 'Function refactor', a: 'function total(items) {\n  let sum = 0;\n  for (let i = 0; i < items.length; i++) {\n    sum += items[i].price * items[i].qty;\n  }\n  return sum;\n}\n', b: 'function total(items, taxRate = 0) {\n  const sum = items.reduce((s, it) => s + it.price * it.qty, 0);\n  return Math.round(sum * (1 + taxRate) * 100) / 100;\n}\n' },
  { name: 'Release notes', a: '# Release 1.4\n\n- Faster search\n- Fix login redirect\n- Update docs\n', b: '# Release 1.5\n\n- Faster search\n- Fix login redirect on Safari\n- Add CSV export\n- Update docs\n' }
];
