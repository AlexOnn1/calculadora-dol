# Calculadora de Notas Uninassau

Site simples (HTML, CSS e JavaScript puro) que calcula a nota final de uma disciplina e mostra a situação do aluno.

## Regras usadas

- **AV1** = média das AOLs 1 a 4 × 0,4 (de 0 a 4). O aluno digita a AV1 já calculada, como aparece no portal, ou calcula pelas AOLs
- **AV2** = nota de 0 a 10 × 0,6
- **Nota final** = AV1 + AV2
  - 7,0 ou mais: **Aprovado**
  - de 4,0 até 6,9: **pode fazer a Avaliação Final (AF)**
  - abaixo de 4,0: **Reprovado**
- **AF**: (nota final + AF) ÷ 2 precisa ser 5,0 ou mais. O site mostra a nota mínima da AF (10 − nota final) e, se o aluno digitar a nota da AF, o resultado.

## Como usar

Abra o `index.html` no navegador. Não precisa instalar nada.

Para publicar no GitHub Pages: **Settings → Pages → Deploy from a branch → escolha a branch principal do repositório / `(root)`**.
