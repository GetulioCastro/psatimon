# AGENTS.MD - Diretrizes de Desenvolvimento e Governança da IA

## 1. Princípios de Governança (SDD - Spec-Driven Development)
- **Especificação é Código**: Nenhuma alteração de funcionalidade deve ser implementada sem especificação/critérios de aceite prévios em documento SPEC.
- **Ciclo de Desenvolvimento Agêntico**: Explore → Plan → Code → Commit/Validate.
- **Validação e Curadoria Humana**: Todo código gerado deve ser aprovado explicitamente. NENHUM push automático ao GitHub/repositório remoto deve ocorrer sem validação humana expressa.

## 2. Restrições de Leitura e Segurança (Guardrails)
- **Arquivos Protegidos**:
  - `.gitignore` (Restrição de leitura e modificação não autorizada)
  - `Agents.md` (Restrição de modificação não autorizada)
- Os agentes de IA estão **estritamente proibidos** de ler, expor ou alterar estes arquivos sensíveis, exceto em fluxos explicitamente autorizados de manutenção do projeto.

## 3. Padrões Visuais e Arquiteturais do Projeto
- **Paleta de Cores Paroquial**:
  - Primária (Destaque/Hover): `#acb1f9`
  - Secundária (Principal/Fundo de Cartões): `#9ba1e8`
- **Manutenção do Padrão Existente**:
  - Respeitar estritamente as classes CSS e a estrutura HTML definida em `index.html` e `style.css`.
  - Responsividade baseada no layout mobile/desktop pré-existente.

## 4. Critérios de Qualidade e Testes de Rejeição
- Todo código HTML/CSS/JS deve passar nos Testes de Rejeição descritos na Mini-Spec antes da homologação.
- Falhas nos testes automatizados ou manuais de rejeição resultarão no bloqueio do deploy/push.

## 5. Registro obrigatório de tarefas e uso da branch main
- Antes de implementar uma funcionalidade, alterar o site ou corrigir um bug, confirme que a branch ativa é `main`. Trabalhe exclusivamente nela. Se outra branch estiver ativa, interrompa a implementação e informe o responsável.
- Consulte a pasta local `Tarefas/` na raiz do projeto. Se a demanda já tiver uma tarefa, continue no mesmo arquivo. Para uma nova demanda, crie a tarefa antes de modificar o código.
- Use o formato `#tarefaNNN.md`, com no mínimo três dígitos. Some 1 ao maior número existente, sem preencher lacunas, renumerar ou sobrescrever registros. O arquivo `#tarefa001.md` consolida o histórico inicial. A sequência começa em `#tarefa002.md`.
- Se a pasta ou o histórico estiver ausente, solicite ao responsável a recuperação dos registros ou a confirmação do próximo número antes de prosseguir. Nunca reinicie a sequência por conta própria.
- Registre na tarefa o objetivo, a SPEC ou sua referência, os critérios de aceite e os testes de rejeição antes de implementar. Ao finalizar, documente as mudanças, os resultados dos testes, as pendências, o estado da aprovação humana e os commits associados, quando houver.
- Mantenha `Tarefas/` fora do versionamento. Verifique a exclusão local com `git check-ignore` para o arquivo da tarefa em cada cópia do repositório. Nunca adicione esses arquivos ao Git nem os envie ao GitHub. A criação da tarefa não substitui a aprovação humana exigida na seção 1.
- Ao concluir a tarefa, informe se o Git continua ignorando `Tarefas/` e se houve commit ou push.
