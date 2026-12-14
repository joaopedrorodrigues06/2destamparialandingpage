# 2D Estamparia - Landing Page

Landing page institucional da **2D Estamparia** (Camisas e uniformes personalizados em Vila Velha - ES).

## 🚀 Tecnologias
- HTML5 semântico
- CSS3 moderno e responsivo
- JavaScript vanilla

## 📁 Estrutura do Projeto
`	ext
├── assets/
│   └── images/
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── index.html
└── README.md
`

## 💻 Visualização local (com recarga automática)
Precisa apenas do [Node.js](https://nodejs.org) instalado. Nada é baixado.

- **iniciar.bat**: dê dois cliques. Abre o servidor e o navegador em http://localhost:5500. Se já estiver rodando, só abre o navegador.
- **parar.bat**: encerra o servidor (ou feche a janela preta "2D Estamparia - servidor").
- **reiniciar.bat**: para e inicia de novo.

Ao salvar qualquer arquivo do site (HTML, CSS, JS, imagens), o navegador recarrega sozinho.
Se a porta 5500 estiver ocupada, o servidor usa a próxima livre (5501, 5502...) e mostra o endereço na janela.
Pelo terminal: `npm run dev`.

O servidor fica em `dev/server.js`, não usa dependências e nunca serve `.env`, `.git` ou a pasta `dev`.