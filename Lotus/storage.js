import AsyncStorage from '@react-native-async-storage/async-storage';

// Cria uma chave exclusiva para cada usuário.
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