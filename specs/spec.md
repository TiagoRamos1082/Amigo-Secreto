# Especificação do Produto — Sorteador de Amigo Secreto

**Status:** Referência de requisitos da v1
**Versão:** 1.1
**Abordagem:** Spec-Driven Development (SDD)

Os critérios abaixo descrevem o produto esperado. A situação da implementação e da validação está em [prontidão](release-readiness.md).

## 1. Visão geral

Aplicação web para criação e gerenciamento de sorteios de amigo secreto. Um organizador cria uma conta, cadastra um sorteio e seus participantes, configura restrições opcionais e executa o sorteio. Após a conclusão, o sistema disponibiliza um link secreto e individual para cada participante consultar somente quem tirou.

O organizador não poderá consultar os resultados individuais pelo painel. Sua função será administrar o sorteio e distribuir os links.

## 2. Objetivos

- Permitir que uma pessoa autenticada crie e gerencie seus sorteios.
- Suportar inicialmente até 32 participantes por sorteio.
- Permitir restrições opcionais entre participantes.
- Garantir uma distribuição válida: cada pessoa tira uma pessoa e é tirada por exatamente uma pessoa.
- Gerar links individuais difíceis de adivinhar.
- Não exigir conta dos participantes para consultar seus resultados.
- Impedir que o organizador ou outros participantes consultem resultados que não lhes pertencem.

## 3. Fora do escopo da primeira versão

- Envio automático de links por e-mail, WhatsApp ou SMS.
- Lista de desejos ou sugestões de presentes.
- Chat entre participantes.
- Sorteios com mais de 32 participantes.
- Recuperação de links individuais perdidos pelo participante.
- Aplicativo mobile nativo.

## 4. Perfis e permissões

### 4.1 Visitante
- Pode acessar a homepage.
- Pode visualizar a apresentação do serviço.
- Pode iniciar o cadastro ou login.
- Pode acessar uma página de resultado somente se possuir um token válido.

### 4.2 Organizador autenticado
- Pode criar sorteios.
- Pode visualizar e administrar os próprios sorteios ainda não realizados.
- Pode adicionar, editar e remover participantes antes da realização.
- Pode configurar restrições.
- Pode executar o sorteio.
- Pode visualizar os nomes dos participantes e copiar seus respectivos links.
- Não pode consultar a associação entre quem tirou e quem foi tirado depois do sorteio.

### 4.3 Participante
- Não precisa criar conta.
- Pode acessar o resultado por meio do link individual.
- Pode visualizar somente o nome da pessoa que tirou.
- Não pode consultar resultados de outros participantes.

## 5. Requisitos funcionais

### RF-01 — Homepage
O sistema deve apresentar uma página inicial pública com uma explicação breve do serviço e opções para criar um sorteio ou entrar na conta.

O organizador conectado deve ser identificado na homepage e ter acesso ao menu de perfil, com opções para alterar o nome, acessar seus sorteios e sair.

### RF-02 — Cadastro e autenticação
O sistema deve permitir cadastro, login e logout por meio do Supabase Auth. Somente usuários autenticados podem criar sorteios.

### RF-02A — Recuperação de senha
O login deve oferecer uma opção para solicitar recuperação por e-mail e concluir a troca de senha. O fluxo deve ser validado no ambiente publicado.

### RF-03 — Criar sorteio
O organizador deve informar o nome do sorteio. O sorteio deve pertencer ao usuário autenticado que o criou.

O organizador pode excluir seus sorteios em preparação ou concluídos pelo painel. A ação exige pressionar o botão por 900 ms e confirmar a exclusão permanente em uma caixa de diálogo. Os links individuais de sorteios excluídos deixam de funcionar.

### RF-04 — Gerenciar participantes
O organizador deve poder adicionar, editar e remover participantes enquanto o sorteio não tiver sido realizado. Cada participante deve possuir um nome não vazio. Um mesmo sorteio não pode conter menos de 2 nem mais de 32 participantes no momento da realização.

### RF-05 — Restrições opcionais
O organizador pode cadastrar:
- **Proibição:** participante A não pode tirar participante B.
- **Atribuição fixa:** participante A deve tirar participante B.

Não é permitido que uma pessoa tire a si própria. O sistema deve validar conflitos e informar quando não existir uma distribuição possível.

### RF-06 — Executar sorteio
O sistema deve executar o sorteio somente quando houver participantes suficientes e uma distribuição válida. O resultado deve garantir:
- Cada participante tira exatamente uma pessoa.
- Cada participante é tirado exatamente uma vez.
- Ninguém tira a si próprio.
- Todas as proibições são respeitadas.
- Todas as atribuições fixas são respeitadas.

Se não houver solução, o sorteio não deve ser parcialmente gravado nem marcado como concluído.

### RF-07 — Links individuais
Após a execução bem-sucedida, o sistema deve gerar um ID aleatório e exclusivo para cada participante.

O ID será o único identificador presente no link individual, no formato `/s/{id}`. Ele deve ser gerado com um gerador criptograficamente seguro, possuir entropia suficiente para impedir adivinhações práticas e não seguir sequências previsíveis.

O banco deve armazenar somente o hash SHA-256 do ID, nunca o ID original.

### RF-08 — Consultar resultado
Ao acessar um link válido, o participante deve visualizar somente o nome da pessoa que tirou.

O servidor deve calcular o hash do ID recebido e localizar o resultado correspondente.

Um ID inválido ou inexistente deve apresentar uma mensagem genérica de link inválido ou indisponível, sem revelar dados do sorteio.

### RF-09 — Distribuir links
O painel do organizador deve exibir cada participante com uma ação para copiar seu link individual. Deve existir também uma ação para copiar todos os links em um formato organizado.

O sistema deve deixar claro ao organizador que cada link deve ser entregue somente ao participante correspondente.

### RF-10 — Painel de sorteios
O organizador deve visualizar os sorteios que criou e seu estado, distinguindo pelo menos sorteios em preparação e sorteios concluídos.

### RF-11 — Reabrir sorteio
O organizador pode voltar à preparação de um sorteio concluído após confirmar a reabertura. O sistema preserva participantes e restrições, descarta a distribuição anterior e invalida os links antigos. A nova conclusão gera novos links.

## 6. Requisitos não funcionais

### RNF-01 — Segurança
- Operações privilegiadas devem ocorrer no servidor.
- A chave `service_role` do Supabase nunca pode ser exposta ao navegador.
- As políticas RLS devem restringir o acesso aos dados de acordo com o proprietário e com as regras de cada recurso.
- O endpoint de consulta deve validar o ID no servidor e retornar apenas o nome sorteado.
- IDs devem ser gerados com gerador criptograficamente seguro e possuir entropia suficiente.
- O banco deve armazenar somente o hash SHA-256 dos IDs.
- Respostas e logs não devem registrar IDs em texto puro.

### RNF-02 — Privacidade
O organizador não deve ter uma tela, endpoint ou consulta que revele a relação completa dos resultados. O acesso aos resultados deve ocorrer exclusivamente pelo token individual.

### RNF-03 — Integridade
A gravação do sorteio e dos tokens deve ser atômica: ou todos os resultados e tokens são persistidos, ou nenhum deles é.

### RNF-04 — Compatibilidade
A aplicação deve funcionar em navegadores modernos para desktop e dispositivos móveis, com layout responsivo.

### RNF-05 — Implantação
A aplicação deve poder ser implantada na Vercel e utilizar Supabase como serviço de autenticação e banco PostgreSQL.

## 7. Regras de negócio

- RN-REG-01: um sorteio deve possuir no mínimo 2 e no máximo 32 participantes para ser executado.
- RN-REG-02: nomes de participantes não precisam ser únicos.
- RN-REG-03: participantes são identificados internamente por IDs, não apenas por seus nomes.
- RN-REG-04: ninguém pode tirar a si próprio.
- RN-REG-05: cada participante deve aparecer exatamente uma vez como destinatário.
- RN-REG-06: atribuições fixas e proibições devem ser consideradas simultaneamente.
- RN-REG-07: conflitos ou impossibilidade de solução devem impedir a conclusão do sorteio.
- RN-REG-08: um sorteio concluído só pode ser editado após reabertura.
- RN-REG-09: o organizador não pode visualizar os resultados individuais.
- RN-REG-10: um ID aleatório individual dá acesso somente ao resultado associado a ele.

## 8. Fluxos principais

### Fluxo A — Criar e preparar sorteio
1. Visitante acessa a homepage.
2. Seleciona a opção de criar sorteio.
3. Faz login ou cadastro.
4. Informa o nome do sorteio.
5. Adiciona participantes.
6. Opcionalmente configura proibições e atribuições fixas.
7. Salva o sorteio em preparação.

### Fluxo B — Executar e distribuir
1. Organizador abre um sorteio em preparação.
2. Solicita a execução.
3. O sistema valida quantidade de participantes e restrições.
4. O algoritmo procura uma distribuição válida.
5. Se não houver solução, o sistema informa o motivo e mantém o sorteio em preparação.
6. Se houver solução, o sistema persiste os resultados e os hashes dos tokens atomicamente.
7. O sorteio passa para concluído.
8. O organizador copia e distribui os links individuais.

### Fluxo C — Consultar resultado
1. Participante abre seu link.
2. O servidor calcula o hash do ID recebido.
3. O servidor localiza o registro correspondente ao hash.
4. Se válido, retorna somente o nome da pessoa sorteada.
5. Se inválido, apresenta uma mensagem genérica.

## 9. Critérios de aceitação

- [ ] Após entrar, o organizador acessa o painel existente.
- [ ] O organizador pode solicitar recuperação de senha e concluir a troca.

- [ ] Um visitante consegue acessar a homepage sem login.
- [ ] Um visitante não autenticado não consegue criar sorteios.
- [ ] Um usuário autenticado consegue criar um sorteio.
- [ ] É possível cadastrar até 32 participantes.
- [ ] Não é possível executar um sorteio com menos de 2 ou mais de 32 participantes.
- [ ] Nomes repetidos são aceitos.
- [ ] O sistema respeita proibições e atribuições fixas.
- [ ] O sistema identifica quando não existe solução válida.
- [ ] Cada participante tira uma pessoa e é tirado por uma pessoa.
- [ ] Cada participante recebe um ID individual aleatório e não previsível.
- [ ] O banco armazena o hash SHA-256 do ID, não o ID original.
- [ ] Um link válido mostra somente o resultado correspondente.
- [ ] Um link inválido não revela informações do sorteio.
- [ ] O organizador consegue copiar um link ou todos os links.
- [ ] O organizador não consegue visualizar os resultados pelo painel.
- [ ] Um sorteio concluído pode ser reaberto, invalidando os links anteriores e preservando participantes e regras.

## 10. Premissas e decisões em aberto

- A primeira versão utilizará autenticação por e-mail e senha via Supabase Auth, salvo decisão posterior.
- Não haverá envio automático dos links; a distribuição será manual pelo organizador.
- A exclusão pelo organizador é permanente e também se aplica a sorteios concluídos.
- A interface e o nome definitivo do produto ainda podem ser definidos durante o planejamento visual.
