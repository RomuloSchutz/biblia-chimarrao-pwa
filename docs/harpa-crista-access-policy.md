# Harpa Cristã — política de acesso e publicação

## Estado atual
- O módulo administrativo pode ser preparado e acessado somente por conta reconhecida como administradora pela aplicação.
- Nenhuma letra, partitura, gravação, transcrição ou outro conteúdo protegido da Harpa Cristã deve ser inserido antes da autorização da CPAD.
- O card público pode informar que o recurso está em preparação, sem expor conteúdo.

## Condições para liberação pública
A liberação depende de autorização formal que cubra o uso pretendido. Antes de publicar, confirmar expressamente:
1. reprodução e armazenamento digital;
2. disponibilização no site e no PWA;
3. acesso público e eventual uso offline/cache;
4. materiais autorizados (letras, partituras, áudio);
5. prazo, território, atribuição e limites.

## Segurança
A condição administrativa deve ser verificada por identidade autenticada e autorização confiável do servidor. Ocultar componentes no frontend não constitui controle de acesso suficiente para arquivos privados.

## Princípio de implementação
Não inserir conteúdo da Harpa em assets públicos, bundles do frontend, service worker ou cache público antes da autorização. Quando houver licença, implementar a proteção correspondente ao escopo autorizado.
