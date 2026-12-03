# Imagens de demonstração

Fotografias **ilustrativas** usadas apenas pelo seed de desenvolvimento.
Elas **não representam** os imóveis cadastrados — os imóveis do seed são fictícios.

Origem: [Unsplash](https://unsplash.com), sob a [Licença Unsplash](https://unsplash.com/license)
(uso gratuito, inclusive comercial, sem necessidade de atribuição).
Cada arquivo mantém o identificador da foto original:
`https://unsplash.com/photos/<id>` ou `https://images.unsplash.com/photo-<id>`.

As imagens foram redimensionadas para 1280 px de largura.

## Organização

| Pasta          | Uso no seed                                   |
| -------------- | --------------------------------------------- |
| `casa/`        | Capa de casas                                 |
| `apartamento/` | Capa de apartamentos                          |
| `cobertura/`   | Capa de coberturas                            |
| `interior/`    | Fotos internas extras (casas/aptos/coberturas)|
| `comercial/`   | Imóveis comerciais                            |
| `terreno/`     | Terrenos                                      |
| `rural/`       | Sítios e chácaras                             |

Para trocar as fotos, substitua os arquivos `.jpg` mantendo as pastas.
Imóveis já criados pelo seed não são alterados; para regenerá-los, rode
`npm run seed:clean-demo -- --yes` e depois `npm run seed`.
