import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_USUARIOS = '@lotus:usuarios';

// ------------------------------------------
// CONTAS DE USUÁRIO (CADASTRO E LOGIN)
// ------------------------------------------

export async function cadastrarUsuario({ nome, email, senha }) {
  const emailFormatado = email.trim().toLowerCase();
  const dados = await AsyncStorage.getItem(CHAVE_USUARIOS);
  const usuarios = dados ? JSON.parse(dados) : [];

  const jaExiste = usuarios.some((u) => u.email === emailFormatado);
  if (jaExiste) {
    throw new Error('Este e-mail já está cadastrado.');
  }

  const novoUsuario = {
    id: Date.now().toString(),
    nome: nome.trim(),
    email: emailFormatado,
    senha,
  };

  await AsyncStorage.setItem(
    CHAVE_USUARIOS,
    JSON.stringify([...usuarios, novoUsuario])
  );

  return {
    id: novoUsuario.id,
    nome: novoUsuario.nome,
    email: novoUsuario.email,
  };
}

export async function loginUsuario({ email, senha }) {
  const emailFormatado = email.trim().toLowerCase();
  const dados = await AsyncStorage.getItem(CHAVE_USUARIOS);
  const usuarios = dados ? JSON.parse(dados) : [];

  const encontrado = usuarios.find(
    (u) => u.email === emailFormatado && u.senha === senha
  );

  if (!encontrado) {
    throw new Error('E-mail ou senha incorretos.');
  }

  return {
    id: encontrado.id,
    nome: encontrado.nome,
    email: encontrado.email,
  };
}

// ------------------------------------------
// PROJETOS POR USUÁRIO
// ------------------------------------------

function obterChaveProjetos(usuarioId) {
  return `@lotus:projetos:${usuarioId}`;
}

// Busca os projetos do usuário conectado.
export async function carregarProjetos(usuarioId) {
  try {
    if (!usuarioId) return [];

    const dados = await AsyncStorage.getItem(
      obterChaveProjetos(usuarioId)
    );

    return dados ? JSON.parse(dados) : [];
  } catch (error) {
    console.error('Erro ao carregar projetos:', error);
    return [];
  }
}

// Salva os projetos do usuário conectado.
export async function salvarProjetos(projetos, usuarioId) {
  try {
    if (!usuarioId) return false;

    await AsyncStorage.setItem(
      obterChaveProjetos(usuarioId),
      JSON.stringify(projetos)
    );

    return true;
  } catch (error) {
    console.error('Erro ao salvar projetos:', error);
    return false;
  }
}

// Atualiza um projeto pelo ID.
export async function atualizarProjeto(id, dadosAtualizados, usuarioId) {
  try {
    if (!usuarioId) return null;

    const projetos = await carregarProjetos(usuarioId);

    const projetosAtualizados = projetos.map((projeto) => {
      if (String(projeto.id) === String(id)) {
        return {
          ...projeto,
          ...dadosAtualizados,
        };
      }

      return projeto;
    });

    await salvarProjetos(projetosAtualizados, usuarioId);

    return projetosAtualizados;
  } catch (error) {
    console.error('Erro ao atualizar projeto:', error);
    return null;
  }
}

// Exclui um projeto pelo ID.
export async function excluirProjeto(id, usuarioId) {
  try {
    if (!usuarioId) return null;

    const projetos = await carregarProjetos(usuarioId);

    const projetosAtualizados = projetos.filter(
      (projeto) => String(projeto.id) !== String(id)
    );

    await salvarProjetos(projetosAtualizados, usuarioId);

    return projetosAtualizados;
  } catch (error) {
    console.error('Erro ao excluir projeto:', error);
    return null;
  }
}