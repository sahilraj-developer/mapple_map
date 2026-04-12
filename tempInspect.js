const pkg = require('./node_modules/mappls-web-maps/lib/index.js');
const p = new pkg.mappls_plugin();
console.log('search exists:', typeof p.search);
console.log(p.search.toString().slice(0,2000));
